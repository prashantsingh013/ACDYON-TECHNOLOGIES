import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { ingestionEngine } from './ingestion.js';
import { dbOperations } from './database.js';
import { config } from './config.js';
import { mockInjectRobotsRules, clearRobotsCache } from './utils/robots.js';

describe('Ingestion Platform - IngestionEngine & Circuit Breaker', () => {
  let originalConfig: typeof config;

  beforeEach(() => {
    // Backup original config values
    originalConfig = { ...config };
    
    // Setup clean database before each test
    dbOperations.clearDatabase();
    
    // Reset circuit breakers
    ingestionEngine.resetBreaker('mock');
    ingestionEngine.resetBreaker('real');
    
    // Mock robots.txt rules to avoid hitting network for robots.txt in tests
    mockInjectRobotsRules('https://www.arbeitnow.com/api/job-board-api', []);
    
    vi.restoreAllMocks();
  });

  afterEach(() => {
    // Restore config values
    Object.assign(config, originalConfig);
    clearRobotsCache();
  });

  it('should successfully ingest jobs from the mock provider', async () => {
    // Initially DB is empty
    const initialJobs = dbOperations.getJobs({ limit: 10 });
    expect(initialJobs.total).toBe(0);

    // Disable real provider fetch by mocking its execution to return empty array or succeed
    vi.spyOn(globalThis, 'fetch').mockImplementation(() => {
      return Promise.resolve(new Response(JSON.stringify({ data: [] }), { status: 200 }));
    });

    const summary = await ingestionEngine.runIngestion();

    expect(summary.successCount).toBe(2); // mock and real providers both processed
    expect(summary.failedCount).toBe(0);

    const mockDetails = summary.details.find(d => d.provider === 'mock');
    expect(mockDetails).toBeDefined();
    expect(mockDetails!.jobsFetched).toBe(5);
    expect(mockDetails!.jobsSaved).toBe(5);

    // Check database has 5 jobs
    const dbJobs = dbOperations.getJobs({ limit: 10 });
    expect(dbJobs.total).toBe(5);
  });

  it('should filter out duplicate jobs during ingestion (duplicate detection)', async () => {
    // Setup mock fetch for real provider to return empty list
    vi.spyOn(globalThis, 'fetch').mockImplementation(() => {
      return Promise.resolve(new Response(JSON.stringify({ data: [] }), { status: 200 }));
    });

    // Run first ingestion (adds 5 mock jobs)
    const run1 = await ingestionEngine.runIngestion();
    expect(run1.details.find(d => d.provider === 'mock')!.jobsSaved).toBe(5);

    // Run second ingestion (should fetch 5 but save 0 duplicates)
    const run2 = await ingestionEngine.runIngestion();
    expect(run2.details.find(d => d.provider === 'mock')!.jobsSaved).toBe(0);
    expect(run2.details.find(d => d.provider === 'mock')!.jobsFetched).toBe(5);
  });

  it('should respect the global kill switch INGESTION_DISABLED', async () => {
    config.INGESTION_DISABLED = true;

    const summary = await ingestionEngine.runIngestion();

    expect(summary.successCount).toBe(0);
    expect(summary.failedCount).toBe(0);
    expect(summary.details.length).toBe(2);
    expect(summary.details[0].skipped).toBe(true);
    expect(summary.details[1].skipped).toBe(true);

    const dbJobs = dbOperations.getJobs({ limit: 10 });
    expect(dbJobs.total).toBe(0);
  });

  it('should trip the circuit breaker after consecutive failures', async () => {
    // Force circuit breaker failures limit to 2
    config.CIRCUIT_BREAKER_FAILURES = 2;
    config.CIRCUIT_BREAKER_COOLDOWN = 5000; // 5 seconds
    config.MAX_RETRIES = 0; // Disable retries to fail quickly in testing

    // Mock fetch for real provider to fail with Network Error
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(() => {
      return Promise.reject(new Error('Network connection failed'));
    });

    // Run 1st failure
    const run1 = await ingestionEngine.runIngestion();
    expect(run1.failedCount).toBe(1);
    expect(run1.details.find(d => d.provider === 'real')!.success).toBe(false);
    expect(run1.details.find(d => d.provider === 'real')!.error).toContain('Network connection failed');
    expect(ingestionEngine.getBreakerStates()['real'].status).toBe('CLOSED'); // Needs 2 failures

    // Run 2nd failure
    const run2 = await ingestionEngine.runIngestion();
    expect(run2.failedCount).toBe(1);
    expect(ingestionEngine.getBreakerStates()['real'].status).toBe('OPEN'); // Should be OPEN now

    // Run 3rd ingestion - Real provider should be blocked by circuit breaker immediately
    fetchMock.mockClear(); // Reset fetch spy calls count
    const run3 = await ingestionEngine.runIngestion();
    expect(run3.details.find(d => d.provider === 'real')!.skipped).toBe(true);
    expect(run3.details.find(d => d.provider === 'real')!.error).toBe('Circuit Breaker is OPEN');
    expect(fetchMock).not.toHaveBeenCalled(); // fetch was not even called
  });

  it('should transition circuit breaker to HALF_OPEN and recover after cooldown', async () => {
    config.CIRCUIT_BREAKER_FAILURES = 1;
    config.CIRCUIT_BREAKER_COOLDOWN = 100; // very short cooldown
    config.MAX_RETRIES = 0;

    // 1. Force failure to open the breaker
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(() => {
      return Promise.reject(new Error('Network error'));
    });

    await ingestionEngine.runIngestion();
    expect(ingestionEngine.getBreakerStates()['real'].status).toBe('OPEN');

    // 2. Wait for cooldown to expire
    await new Promise(resolve => setTimeout(resolve, 150));

    // 3. Mock fetch to succeed now
    fetchMock.mockImplementation(() => {
      return Promise.resolve(new Response(JSON.stringify({ data: [] }), { status: 200 }));
    });

    // 4. Run ingestion again: status should transition to HALF_OPEN and then to CLOSED on success
    const run = await ingestionEngine.runIngestion();
    expect(run.details.find(d => d.provider === 'real')!.success).toBe(true);
    expect(ingestionEngine.getBreakerStates()['real'].status).toBe('CLOSED');
  });
});

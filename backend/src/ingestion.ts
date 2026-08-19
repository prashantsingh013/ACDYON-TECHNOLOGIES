import { config } from './config.js';
import { dbOperations } from './database.js';
import { JobProvider, NormalizedJob } from './providers/types.js';
import { RealJobProvider } from './providers/real.js';
import { MockJobProvider } from './providers/mock.js';

export type CircuitBreakerStatus = 'CLOSED' | 'OPEN' | 'HALF_OPEN';

export interface ProviderBreakerState {
  status: CircuitBreakerStatus;
  consecutiveFailures: number;
  lastFailureTime: number | null;
}

export class IngestionEngine {
  private providers: JobProvider[];
  private breakerStates: Map<string, ProviderBreakerState> = new Map();

  constructor() {
    this.providers = [
      new RealJobProvider(),
      new MockJobProvider()
    ];
    for (const provider of this.providers) {
      this.breakerStates.set(provider.name, {
        status: 'CLOSED',
        consecutiveFailures: 0,
        lastFailureTime: null
      });
    }
  }

  getBreakerStates(): Record<string, ProviderBreakerState> {
    const states: Record<string, ProviderBreakerState> = {};
    for (const [name, state] of this.breakerStates.entries()) {
      states[name] = { ...state };
    }
    return states;
  }

  // Force-reset a specific breaker (useful for manual trigger or tests)
  resetBreaker(providerName: string) {
    const state = this.breakerStates.get(providerName);
    if (state) {
      state.status = 'CLOSED';
      state.consecutiveFailures = 0;
      state.lastFailureTime = null;
    }
  }
  
  // Method to check circuit breaker permission for a provider
  private checkCircuitBreaker(providerName: string): boolean {
    const state = this.breakerStates.get(providerName);
    if (!state) return true;

    if (state.status === 'OPEN') {
      const now = Date.now();
      const timeSinceFailure = now - (state.lastFailureTime || 0);
      if (timeSinceFailure >= config.CIRCUIT_BREAKER_COOLDOWN) {
        state.status = 'HALF_OPEN';
        console.log(`[CircuitBreaker] Provider "${providerName}" cooldown elapsed. Transitioning to HALF_OPEN.`);
        return true;
      }
      console.warn(`[CircuitBreaker] Provider "${providerName}" execution blocked. Status is OPEN. Time remaining: ${Math.max(0, config.CIRCUIT_BREAKER_COOLDOWN - timeSinceFailure)}ms`);
      return false;
    }

    return true;
  }

  // Report execution result to the circuit breaker
  private reportBreakerResult(providerName: string, success: boolean) {
    const state = this.breakerStates.get(providerName);
    if (!state) return;

    if (success) {
      if (state.status === 'HALF_OPEN') {
        console.log(`[CircuitBreaker] Provider "${providerName}" execution succeeded in HALF_OPEN. Resetting to CLOSED.`);
      }
      state.status = 'CLOSED';
      state.consecutiveFailures = 0;
      state.lastFailureTime = null;
    } else {
      state.consecutiveFailures++;
      if (state.status === 'HALF_OPEN' || state.consecutiveFailures >= config.CIRCUIT_BREAKER_FAILURES) {
        state.status = 'OPEN';
        state.lastFailureTime = Date.now();
        console.error(`[CircuitBreaker] Provider "${providerName}" tripped to OPEN status. Consecutive failures: ${state.consecutiveFailures}`);
      }
    }
  }

  // Helper method for sleep/backoff
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Fetch with retries and exponential backoff
  private async fetchWithRetries(provider: JobProvider): Promise<NormalizedJob[]> {
    let attempt = 0;
    const maxRetries = config.MAX_RETRIES;
    let backoff = config.INITIAL_BACKOFF;

    while (attempt <= maxRetries) {
      try {
        const jobs = await provider.fetchJobs();
        return jobs;
      } catch (err: any) {
        attempt++;
        if (attempt > maxRetries) {
          throw err;
        }
        console.warn(`[IngestionEngine] Fetch failed for provider "${provider.name}" (attempt ${attempt}/${maxRetries + 1}). Retrying in ${backoff}ms. Error: ${err.message}`);
        await this.sleep(backoff);
        backoff *= 2; // exponential backoff
      }
    }
    throw new Error('Unreachable retry logic condition reached');
  }

  // Main run method
  async runIngestion(): Promise<{
    successCount: number;
    failedCount: number;
    details: {
      provider: string;
      success: boolean;
      jobsFetched: number;
      jobsSaved: number;
      error?: string;
      skipped?: boolean;
    }[];
  }> {
    const summary = {
      successCount: 0,
      failedCount: 0,
      details: [] as any[]
    };

    // 1. Global Kill Switch Check
    if (config.INGESTION_DISABLED) {
      console.warn(`[IngestionEngine] Ingestion skipped. Global Kill Switch INGESTION_DISABLED is set to true.`);
      for (const provider of this.providers) {
        summary.details.push({
          provider: provider.name,
          success: false,
          jobsFetched: 0,
          jobsSaved: 0,
          skipped: true,
          error: 'Ingestion is disabled globally'
        });
      }
      return summary;
    }

    for (const provider of this.providers) {
      // 2. Check Circuit Breaker Gate
      if (!this.checkCircuitBreaker(provider.name)) {
        summary.details.push({
          provider: provider.name,
          success: false,
          jobsFetched: 0,
          jobsSaved: 0,
          skipped: true,
          error: 'Circuit Breaker is OPEN'
        });
        summary.failedCount++;
        continue;
      }

      // Add random jitter delay (between 1s and 2.5s) to mimic polite, human browsing behavior
      // Skip in tests to keep test runs fast
      if (process.env.NODE_ENV !== 'test') {
        const jitter = 1000 + Math.random() * 1500;
        console.log(`[IngestionEngine] Waiting ${Math.round(jitter)}ms (jitter) to mimic polite browsing...`);
        await this.sleep(jitter);
      }

      console.log(`[IngestionEngine] Running ingestion for provider "${provider.name}"...`);

      try {
        // 3. Outbound fetch with exponential backoff retries
        const jobs = await this.fetchWithRetries(provider);
        
        // 4. Archive raw payload (if provider exposed it on the normalized list)
        const rawPayloadText = (jobs as any).rawPayloadText;
        if (rawPayloadText) {
          try {
            dbOperations.archivePayload(provider.name, rawPayloadText);
            console.log(`[IngestionEngine] Archived raw payload for provider "${provider.name}"`);
          } catch (err: any) {
            console.error(`[IngestionEngine] Failed to archive raw payload: ${err.message}`);
          }
        } else if (provider.name === 'mock') {
          // For mock provider, archive the JSON stringified jobs as mock payload
          try {
            dbOperations.archivePayload(provider.name, JSON.stringify(jobs, null, 2));
          } catch (err: any) {
            console.error(`[IngestionEngine] Failed to archive mock payload: ${err.message}`);
          }
        }

        // 5. Database Insertion & Duplicate Filtering
        let savedJobs = 0;
        for (const job of jobs) {
          try {
            const inserted = dbOperations.insertJob({
              id: job.id,
              title: job.title,
              company: job.company,
              location: job.location,
              description: job.description,
              url: job.url,
              source: job.source,
              published_at: job.publishedAt,
              employment_type: job.employmentType,
              remote: job.remote ? 1 : 0,
              content_hash: job.contentHash,
              bookmarked: 0,
              notes: ''
            });
            if (inserted) {
              savedJobs++;
            }
          } catch (err: any) {
            console.error(`[IngestionEngine] Error inserting job "${job.title}": ${err.message}`);
          }
        }

        // Report Success to Breaker
        this.reportBreakerResult(provider.name, true);
        summary.successCount++;
        summary.details.push({
          provider: provider.name,
          success: true,
          jobsFetched: jobs.length,
          jobsSaved: savedJobs
        });

      } catch (err: any) {
        // Report Failure to Breaker
        console.error(`[IngestionEngine] Failed to ingest from provider "${provider.name}": ${err.message}`);
        this.reportBreakerResult(provider.name, false);
        summary.failedCount++;
        summary.details.push({
          provider: provider.name,
          success: false,
          jobsFetched: 0,
          jobsSaved: 0,
          error: err.message
        });
      }
    }

    return summary;
  }
}

// Export single singleton instance of IngestionEngine for use in the app
export const ingestionEngine = new IngestionEngine();

import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import { dbOperations, getDatabase } from './database.js';
import { ingestionEngine } from './ingestion.js';

const app = express();

// Middlewares
app.use(cors({
  origin: '*', // For development, allow any origin. In production, restrict to frontend url.
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type']
}));
app.use(express.json());

// Initialize Database on startup
try {
  getDatabase();
  console.log('✅ Database initialized successfully.');
} catch (err) {
  console.error('❌ Failed to initialize database on startup:', err);
}

// 1. GET /api/jobs - Paginated and filtered jobs list
app.get('/api/jobs', (req, res) => {
  try {
    const search = req.query.search ? String(req.query.search) : undefined;
    const location = req.query.location ? String(req.query.location) : undefined;
    const remote = req.query.remote !== undefined ? req.query.remote === 'true' : undefined;
    const source = req.query.source ? String(req.query.source) : undefined;
    const bookmarked = req.query.bookmarked !== undefined ? req.query.bookmarked === 'true' : undefined;
    const page = req.query.page ? Math.max(1, parseInt(String(req.query.page), 10)) : 1;
    const limit = req.query.limit ? Math.max(1, parseInt(String(req.query.limit), 10)) : 10;

    const result = dbOperations.getJobs({
      search,
      location,
      remote,
      source,
      bookmarked,
      page,
      limit
    });

    res.json({
      success: true,
      page,
      limit,
      total: result.total,
      totalPages: Math.ceil(result.total / limit),
      jobs: result.jobs
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 1.1 POST /api/jobs/:id/bookmark - Toggle job bookmark status
app.post('/api/jobs/:id/bookmark', (req, res) => {
  try {
    const jobId = req.params.id;
    const isBookmarked = dbOperations.toggleBookmark(jobId);
    console.log(`[API] Toggled bookmark for job ${jobId}. New status: ${isBookmarked}`);
    res.json({
      success: true,
      bookmarked: isBookmarked
    });
  } catch (err: any) {
    res.status(404).json({ success: false, error: err.message });
  }
});

// 1.2 POST /api/jobs/:id/notes - Save personal diary notes for a job
app.post('/api/jobs/:id/notes', (req, res) => {
  try {
    const jobId = req.params.id;
    const notes = req.body.notes !== undefined ? String(req.body.notes) : '';
    dbOperations.updateNotes(jobId, notes);
    console.log(`[API] Updated notes for job ${jobId}. Notes length: ${notes.length}`);
    res.json({
      success: true,
      message: 'Notes saved successfully.'
    });
  } catch (err: any) {
    res.status(404).json({ success: false, error: err.message });
  }
});

// 2. GET /api/jobs/stats - System statistics and state
app.get('/api/jobs/stats', (req, res) => {
  try {
    const allJobs = dbOperations.getJobs({ limit: 100000 }); // get all to count sources easily
    const total = allJobs.total;
    const realCount = allJobs.jobs.filter(j => j.source === 'real').length;
    const mockCount = allJobs.jobs.filter(j => j.source === 'mock').length;
    
    // Find latest ingestion timestamp
    const latestJob = allJobs.jobs[0]; // ordered by published_at DESC, fetched_at DESC
    const lastIngestedAt = latestJob ? latestJob.fetched_at : null;

    res.json({
      success: true,
      stats: {
        totalJobs: total,
        realJobs: realCount,
        mockJobs: mockCount,
        lastIngestedAt,
        config: {
          maxRetries: config.MAX_RETRIES,
          initialBackoff: config.INITIAL_BACKOFF,
          requestTimeout: config.REQUEST_TIMEOUT,
          cacheTtl: config.CACHE_TTL,
          ingestionDisabled: config.INGESTION_DISABLED
        },
        circuitBreakers: ingestionEngine.getBreakerStates()
      }
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 3. GET /api/payloads - Raw API payloads for debugging
app.get('/api/payloads', (req, res) => {
  try {
    const payloads = dbOperations.getRawPayloads();
    res.json({
      success: true,
      payloads: payloads.map(p => ({
        id: p.id,
        providerName: p.provider_name,
        fetchedAt: p.fetched_at,
        payloadLength: p.payload.length,
        // Parsed JSON if possible, else raw string
        payload: (() => {
          try {
            return JSON.parse(p.payload);
          } catch {
            return p.payload;
          }
        })()
      }))
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 4. POST /api/ingest - Manually trigger ingestion run
app.post('/api/ingest', async (req, res) => {
  try {
    console.log('[API] Manual ingestion trigger requested.');
    const result = await ingestionEngine.runIngestion();
    res.json({
      success: true,
      summary: result
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 5. POST /api/reset - Wipe DB and reset breaker states
app.post('/api/reset', (req, res) => {
  try {
    console.log('[API] Reset database requested.');
    dbOperations.clearDatabase();
    ingestionEngine.resetBreaker('real');
    ingestionEngine.resetBreaker('mock');
    res.json({
      success: true,
      message: 'Database cleared and circuit breakers reset.'
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Setup periodic background ingestion: runs every hour
const PERIODIC_INTERVAL_MS = 60 * 60 * 1000;
setInterval(async () => {
  if (!config.INGESTION_DISABLED) {
    console.log('[Scheduler] Running periodic background job ingestion...');
    try {
      const summary = await ingestionEngine.runIngestion();
      console.log('[Scheduler] Periodic ingestion complete:', summary);
    } catch (err: any) {
      console.error('[Scheduler] Error running periodic ingestion:', err.message);
    }
  }
}, PERIODIC_INTERVAL_MS);

// Start server
const PORT = config.PORT;
app.listen(PORT, () => {
  console.log(`🚀 Ingestion Platform Backend listening on port ${PORT}`);
  
  // Trigger initial run on startup unless disabled
  if (!config.INGESTION_DISABLED) {
    console.log('[Startup] Triggering initial background ingestion run...');
    ingestionEngine.runIngestion().then(summary => {
      console.log('[Startup] Initial ingestion complete:', summary);
    }).catch(err => {
      console.error('[Startup] Initial ingestion failed:', err.message);
    });
  }
});

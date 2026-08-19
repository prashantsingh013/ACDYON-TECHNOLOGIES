import { DatabaseSync } from 'node:sqlite';
import { getDatabasePath } from './config.js';

let dbInstance: DatabaseSync | null = null;

export function getDatabase(): DatabaseSync {
  if (!dbInstance) {
    const dbPath = getDatabasePath();
    console.log(`[Database] Initializing SQLite database at: ${dbPath}`);
    dbInstance = new DatabaseSync(dbPath);

    // Enable WAL mode for performance and write concurrency
    dbInstance.exec('PRAGMA journal_mode = WAL;');

    // Initialize Schema
    dbInstance.exec(`
      CREATE TABLE IF NOT EXISTS jobs (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        company TEXT NOT NULL,
        location TEXT,
        description TEXT,
        url TEXT NOT NULL,
        source TEXT NOT NULL,
        published_at TEXT,
        employment_type TEXT,
        remote INTEGER DEFAULT 0,
        fetched_at TEXT NOT NULL,
        content_hash TEXT UNIQUE NOT NULL,
        bookmarked INTEGER DEFAULT 0,
        notes TEXT DEFAULT ''
      );

      CREATE TABLE IF NOT EXISTS raw_payloads (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        provider_name TEXT NOT NULL,
        fetched_at TEXT NOT NULL,
        payload TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_jobs_content_hash ON jobs (content_hash);
      CREATE INDEX IF NOT EXISTS idx_jobs_source ON jobs (source);
    `);

    // Humanised features migrations: Add columns dynamically to support existing DB files
    try {
      dbInstance.exec('ALTER TABLE jobs ADD COLUMN bookmarked INTEGER DEFAULT 0;');
      console.log('[Database] Migrated: added bookmarked column to jobs table.');
    } catch {
      // Column already exists, ignore
    }
    try {
      dbInstance.exec('ALTER TABLE jobs ADD COLUMN notes TEXT DEFAULT \'\';');
      console.log('[Database] Migrated: added notes column to jobs table.');
    } catch {
      // Column already exists, ignore
    }
  }
  return dbInstance;
}

export interface DatabaseJob {
  id: string;
  title: string;
  company: string;
  location: string | null;
  description: string | null;
  url: string;
  source: string;
  published_at: string | null;
  employment_type: string | null;
  remote: number;
  fetched_at: string;
  content_hash: string;
  bookmarked: number;
  notes: string;
}

export interface RawPayload {
  id: number;
  provider_name: string;
  fetched_at: string;
  payload: string;
}

// Database helper functions
export const dbOperations = {
  // Insert a normalized job, ignoring if duplicate content_hash is already present
  insertJob(job: Omit<DatabaseJob, 'fetched_at'>): boolean {
    const db = getDatabase();
    const fetchedAt = new Date().toISOString();
    const query = `
      INSERT OR IGNORE INTO jobs (
        id, title, company, location, description, url, source, published_at, employment_type, remote, fetched_at, content_hash
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const stmt = db.prepare(query);
    const result = stmt.run(
      job.id,
      job.title,
      job.company,
      job.location,
      job.description,
      job.url,
      job.source,
      job.published_at,
      job.employment_type,
      job.remote,
      fetchedAt,
      job.content_hash
    );
    // returns true if row was inserted, false if ignored due to constraint
    return (result.changes as number) > 0;
  },

  // Get jobs with filters, pagination
  getJobs(filters: {
    search?: string;
    location?: string;
    remote?: boolean;
    source?: string;
    bookmarked?: boolean;
    page?: number;
    limit?: number;
  }): { jobs: DatabaseJob[]; total: number } {
    const db = getDatabase();
    const page = filters.page || 1;
    const limit = filters.limit || 10;
    const offset = (page - 1) * limit;

    let query = `SELECT * FROM jobs WHERE 1=1`;
    let countQuery = `SELECT COUNT(*) as count FROM jobs WHERE 1=1`;
    const params: any[] = [];

    if (filters.search) {
      const searchParam = `%${filters.search}%`;
      query += ` AND (title LIKE ? OR company LIKE ? OR description LIKE ?)`;
      countQuery += ` AND (title LIKE ? OR company LIKE ? OR description LIKE ?)`;
      params.push(searchParam, searchParam, searchParam);
    }

    if (filters.location) {
      query += ` AND location LIKE ?`;
      countQuery += ` AND location LIKE ?`;
      params.push(`%${filters.location}%`);
    }

    if (filters.remote !== undefined) {
      query += ` AND remote = ?`;
      countQuery += ` AND remote = ?`;
      params.push(filters.remote ? 1 : 0);
    }

    if (filters.source) {
      query += ` AND source = ?`;
      countQuery += ` AND source = ?`;
      params.push(filters.source);
    }

    if (filters.bookmarked !== undefined) {
      query += ` AND bookmarked = ?`;
      countQuery += ` AND bookmarked = ?`;
      params.push(filters.bookmarked ? 1 : 0);
    }

    // Run count query
    const countStmt = db.prepare(countQuery);
    const countResult = countStmt.get(...params) as { count: number };
    const total = countResult ? countResult.count : 0;

    // Run main query with order, limit, offset
    query += ` ORDER BY published_at DESC, fetched_at DESC LIMIT ? OFFSET ?`;
    const stmt = db.prepare(query);
    const jobs = stmt.all(...params, limit, offset) as unknown as DatabaseJob[];

    return { jobs, total };
  },

  // Check if a content hash already exists
  hasContentHash(contentHash: string): boolean {
    const db = getDatabase();
    const stmt = db.prepare(`SELECT 1 FROM jobs WHERE content_hash = ? LIMIT 1`);
    const row = stmt.get(contentHash);
    return row !== undefined;
  },

  // Toggle bookmark state and return the new state
  toggleBookmark(jobId: string): boolean {
    const db = getDatabase();
    
    // Get current bookmarked state
    const selectStmt = db.prepare(`SELECT bookmarked FROM jobs WHERE id = ? LIMIT 1`);
    const row = selectStmt.get(jobId) as { bookmarked: number } | undefined;
    if (!row) {
      throw new Error(`Job with ID ${jobId} not found`);
    }

    const newBookmarked = row.bookmarked === 1 ? 0 : 1;
    
    // Update state
    const updateStmt = db.prepare(`UPDATE jobs SET bookmarked = ? WHERE id = ?`);
    updateStmt.run(newBookmarked, jobId);

    return newBookmarked === 1;
  },

  // Save personal notes for a job
  updateNotes(jobId: string, notes: string): void {
    const db = getDatabase();
    
    // Update state
    const updateStmt = db.prepare(`UPDATE jobs SET notes = ? WHERE id = ?`);
    const result = updateStmt.run(notes, jobId);
    
    if (result.changes === 0) {
      throw new Error(`Job with ID ${jobId} not found`);
    }
  },

  // Archive a raw payload and prune to last 5 entries
  archivePayload(providerName: string, payload: string): void {
    const db = getDatabase();
    const fetchedAt = new Date().toISOString();

    // Insert payload
    const insertStmt = db.prepare(`
      INSERT INTO raw_payloads (provider_name, fetched_at, payload)
      VALUES (?, ?, ?)
    `);
    insertStmt.run(providerName, fetchedAt, payload);

    // Delete older entries keeping only the latest 5
    const pruneStmt = db.prepare(`
      DELETE FROM raw_payloads
      WHERE id NOT IN (
        SELECT id FROM raw_payloads
        ORDER BY fetched_at DESC
        LIMIT 5
      )
    `);
    pruneStmt.run();
  },

  // Get raw payloads for debugging
  getRawPayloads(): RawPayload[] {
    const db = getDatabase();
    const stmt = db.prepare(`SELECT * FROM raw_payloads ORDER BY fetched_at DESC`);
    return stmt.all() as unknown as RawPayload[];
  },

  // Wipe database (useful for tests)
  clearDatabase(): void {
    const db = getDatabase();
    db.exec('DELETE FROM jobs;');
    db.exec('DELETE FROM raw_payloads;');
  }
};

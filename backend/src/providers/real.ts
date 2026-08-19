import { JobProvider, NormalizedJob, NormalizedJobSchema, computeContentHash, JobSearchParams } from './types.js';
import { checkCrawlPermission } from '../utils/robots.js';
import { config } from '../config.js';
import { z } from 'zod';

const API_ENDPOINT = 'https://www.arbeitnow.com/api/job-board-api';

const USER_AGENTS = [
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4.1 Safari/605.1.15',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:125.0) Gecko/20100101 Firefox/125.0',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'
];


// Schema for Arbeitnow single job item
const ArbeitnowJobSchema = z.object({
  slug: z.string(),
  company_name: z.string(),
  title: z.string(),
  description: z.string(),
  url: z.string().url(),
  location: z.string().nullable().optional(),
  remote: z.boolean().optional(),
  job_types: z.array(z.string()).optional(),
  created_at: z.coerce.number().optional()
});

type ArbeitnowJob = z.infer<typeof ArbeitnowJobSchema>;

// Schema for the full API response
const ArbeitnowResponseSchema = z.object({
  data: z.array(ArbeitnowJobSchema)
});

export class RealJobProvider implements JobProvider {
  name = 'real' as const;

  async fetchJobs(params?: JobSearchParams): Promise<NormalizedJob[]> {
    console.log(`[RealProvider] Starting job ingestion fetch...`);

    // 1. Robots.txt check gate
    await checkCrawlPermission(API_ENDPOINT);

    // 2. Outbound fetch with configured timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), config.REQUEST_TIMEOUT);

    const randomUserAgent = USER_AGENTS[Math.floor(Math.random() * USER_AGENTS.length)];
    let res: Response;
    try {
      res = await fetch(API_ENDPOINT, {
        signal: controller.signal,
        headers: {
          'User-Agent': randomUserAgent,
          'Accept': 'application/json'
        }
      });
    } catch (err: any) {
      if (err.name === 'AbortError') {
        throw new Error(`Fetch request timed out after ${config.REQUEST_TIMEOUT}ms`);
      }
      throw err;
    } finally {
      clearTimeout(timeoutId);
    }

    if (!res.ok) {
      throw new Error(`HTTP error fetching from real source: ${res.status} ${res.statusText}`);
    }

    // 3. Raw payload analysis & suspicious empty-result check
    const textBody = await res.text();

    let jsonParsed: any;
    try {
      jsonParsed = JSON.parse(textBody);
    } catch (err) {
      // Failed parsing is suspicious and invalid
      throw new Error(`Suspicious response: Response body is not valid JSON. First 100 chars: ${textBody.substring(0, 100)}`);
    }

    const responseValidation = ArbeitnowResponseSchema.safeParse(jsonParsed);
    if (!responseValidation.success) {
      // Response doesn't match the expected schema structure
      throw new Error(`Suspicious response: Response structure does not match expected Arbeitnow schema. Error: ${responseValidation.error.message}`);
    }

    const rawJobs = responseValidation.data.data;

    // Rule: empty check
    if (rawJobs.length === 0) {
      // If we got valid schema but 0 jobs, it's valid-empty. Log it.
      console.log(`[RealProvider] Received valid empty response (0 jobs) from source.`);
      return [];
    }

    // Save raw payload in database for debugging purposes (to be called by orchestration engine, but we return raw body text via metadata or just let ingestion engine handle archiving)
    // We will attach raw body for archiving to a side channel, or let the ingestion engine do the fetch & call providers on raw string.
    // In this structure, the ingestion engine passes the raw payload to the database directly, but here we can expose raw string on request or via provider return value if needed.
    // To allow the ingestion engine to archive the raw payload, we can save the raw body inside the ingestion flow.

    const normalizedJobs: NormalizedJob[] = [];

    // 4. Record-by-record validation and normalization
    for (const rawJob of rawJobs) {
      try {
        const publishedDate = rawJob.created_at
          ? new Date(rawJob.created_at * 1000).toISOString()
          : new Date().toISOString();

        const mappedJob = {
          id: `real-${rawJob.slug}`,
          title: rawJob.title,
          company: rawJob.company_name,
          location: rawJob.location || 'Remote',
          description: rawJob.description,
          url: rawJob.url,
          source: 'real' as const,
          publishedAt: publishedDate,
          employmentType: rawJob.job_types && rawJob.job_types.length > 0 ? rawJob.job_types[0] : 'Full-time',
          remote: rawJob.remote ?? false,
          fetchedAt: new Date().toISOString(),
          contentHash: computeContentHash(rawJob.title, rawJob.company_name, rawJob.url)
        };

        const parsedJob = NormalizedJobSchema.safeParse(mappedJob);
        if (parsedJob.success) {
          normalizedJobs.push(parsedJob.data);
        } else {
          console.warn(
            `[RealProvider] Rejected malformed record for "${rawJob.title}" by ${rawJob.company_name}. Errors:`,
            parsedJob.error.format()
          );
        }
      } catch (err: any) {
        console.warn(`[RealProvider] Error mapping job record: ${err.message}`);
      }
    }

    // Attach raw payload to the promise resolution by defining an optional property
    (normalizedJobs as any).rawPayloadText = textBody;

    console.log(`[RealProvider] Successfully fetched and normalized ${normalizedJobs.length} jobs.`);
    return normalizedJobs;
  }
}

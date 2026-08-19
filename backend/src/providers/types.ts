import { z } from 'zod';
import crypto from 'crypto';

export interface JobSearchParams {
  search?: string;
  location?: string;
  remote?: boolean;
  limit?: number;
  page?: number;
}

export const NormalizedJobSchema = z.object({
  id: z.string(),
  title: z.string().min(1, "Title is required"),
  company: z.string().min(1, "Company is required"),
  location: z.string().nullable().default(null),
  description: z.string().nullable().default(null),
  url: z.string().url("Valid URL is required"),
  source: z.enum(['real', 'mock']),
  publishedAt: z.string().nullable().default(null),
  employmentType: z.string().nullable().default(null),
  remote: z.boolean().default(false),
  fetchedAt: z.string().optional(),
  contentHash: z.string()
});

export type NormalizedJob = z.infer<typeof NormalizedJobSchema>;

export interface JobProvider {
  name: string; // 'real' | 'mock'
  fetchJobs(params?: JobSearchParams): Promise<NormalizedJob[]>;
}

/**
 * Computes a unique hash based on a job's title, company, and URL.
 * Used for reliable duplicate detection.
 */
export function computeContentHash(title: string, company: string, url: string): string {
  const input = `${title.toLowerCase().trim()}|${company.toLowerCase().trim()}|${url.toLowerCase().trim()}`;
  return crypto.createHash('sha256').update(input).digest('hex');
}

import { JobProvider, NormalizedJob, computeContentHash } from './types.js';

const MOCK_JOBS_LIST = [
  {
    title: 'Senior TypeScript Developer',
    company: 'Antigravity Systems Inc',
    location: 'San Francisco, CA',
    description: 'We are seeking a senior engineer to work on advanced developer tooling, static analysis, and code intelligence engines. Experience with TypeScript ASTs and compiler design is required.',
    url: 'https://mockjobs.acdyon.com/typescript-dev',
    employmentType: 'Full-time',
    remote: true
  },
  {
    title: 'Full Stack React Engineer',
    company: 'PixelPerfect Labs',
    location: 'Austin, TX',
    description: 'Join our design systems team to build stunning web interfaces. You will create highly customizable components with custom layout engines, Tailwind CSS, and Framer Motion animations.',
    url: 'https://mockjobs.acdyon.com/react-engineer',
    employmentType: 'Full-time',
    remote: true
  },
  {
    title: 'Database Reliability Architect',
    company: 'DataCore Corp',
    location: 'Remote, US',
    description: 'Design, optimize, and secure distributed relational schemas. Experience with WAL databases, SQLite, PostgreSQL, caching architectures, and concurrency optimization is preferred.',
    url: 'https://mockjobs.acdyon.com/database-architect',
    employmentType: 'Contract',
    remote: true
  },
  {
    title: 'System Performance Analyst',
    company: 'VeloTech Research',
    location: 'London, UK',
    description: 'Investigate request latency, optimize memory allocation, and build high-performance network parsers. Candidates should be comfortable with Node.js diagnostics, trace tools, and native addons.',
    url: 'https://mockjobs.acdyon.com/perf-analyst',
    employmentType: 'Full-time',
    remote: false
  },
  {
    title: 'Product Security Engineer',
    company: 'Securify.io',
    location: 'Berlin, DE',
    description: 'Implement secure coding guidelines, build automated robots.txt gateways, manage TLS configs, and audit session persistence. Help protect millions of users across our API endpoints.',
    url: 'https://mockjobs.acdyon.com/security-engineer',
    employmentType: 'Full-time',
    remote: true
  }
];

export class MockJobProvider implements JobProvider {
  name = 'mock' as const;

  async fetchJobs(): Promise<NormalizedJob[]> {
    console.log(`[MockProvider] Generating mock job listings...`);
    const fetchedAt = new Date().toISOString();

    return MOCK_JOBS_LIST.map((job, idx) => {
      const publishedAt = new Date(Date.now() - idx * 86400000).toISOString(); // spread published dates
      return {
        id: `mock-${idx + 1}`,
        title: job.title,
        company: job.company,
        location: job.location,
        description: job.description,
        url: job.url,
        source: 'mock' as const,
        publishedAt,
        employmentType: job.employmentType,
        remote: job.remote,
        fetchedAt,
        contentHash: computeContentHash(job.title, job.company, job.url)
      };
    });
  }
}

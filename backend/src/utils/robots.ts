import { config } from '../config.js';

interface RobotsRules {
  disallowedPaths: string[];
  expiresAt: number;
}

const robotsCache = new Map<string, RobotsRules>();
const CACHE_DURATION_MS = 24 * 60 * 60 * 1000; // 24 hours

/**
 * Normalizes and checks if a path matches a robots.txt rule pattern.
 * Supports standard wildcards like '*' and '?' and prefix matches.
 */
export function isPathDisallowed(path: string, disallowRule: string): boolean {
  if (!disallowRule) return false;

  // Exact prefix match is default
  // Escape regex characters but keep wildcard '*'
  const escapedRule = disallowRule
    .replace(/[.+^${}()|[\]\\]/g, '\\$&') // escape regex special chars
    .replace(/\*/g, '.*')               // '*' wildcard to '.*'
    .replace(/\?/g, '.');               // '?' wildcard to '.'

  const regex = new RegExp(`^${escapedRule}`);
  return regex.test(path);
}

/**
 * Fetches and parses robots.txt for a given URL.
 */
export async function getRobotsRules(targetUrl: string): Promise<string[]> {
  try {
    const urlObj = new URL(targetUrl);
    const host = `${urlObj.protocol}//${urlObj.host}`;

    // Check cache
    const cached = robotsCache.get(host);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.disallowedPaths;
    }

    const robotsUrl = `${host}/robots.txt`;
    console.log(`[Robots Gate] Fetching robots.txt rules from: ${robotsUrl}`);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), config.REQUEST_TIMEOUT);

    const res = await fetch(robotsUrl, {
      signal: controller.signal,
      headers: { 'User-Agent': 'AcdyonChallengeCrawler/1.0' }
    });

    clearTimeout(timeoutId);

    if (!res.ok) {
      // If robots.txt doesn't exist (e.g. 404), assume crawling is allowed
      console.warn(`[Robots Gate] No robots.txt found for ${host} (Status: ${res.status}). Assuming allow.`);
      robotsCache.set(host, { disallowedPaths: [], expiresAt: Date.now() + CACHE_DURATION_MS });
      return [];
    }

    const text = await res.text();
    const disallowedPaths: string[] = [];

    // Parse robots.txt line-by-line
    const lines = text.split(/\r?\n/);
    let inUserAgentSection = false;

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;

      const colonIndex = trimmed.indexOf(':');
      if (colonIndex === -1) continue;

      const key = trimmed.slice(0, colonIndex).trim().toLowerCase();
      const value = trimmed.slice(colonIndex + 1).trim();

      if (key === 'user-agent') {
        // We match '*' (general crawler) or our own crawler agent
        inUserAgentSection = (value === '*' || value.toLowerCase().includes('acdyon'));
      } else if (inUserAgentSection) {
        if (key === 'disallow') {
          if (value) {
            disallowedPaths.push(value);
          }
        }
      }
    }

    robotsCache.set(host, { disallowedPaths, expiresAt: Date.now() + CACHE_DURATION_MS });
    console.log(`[Robots Gate] Parsed ${disallowedPaths.length} disallow rules for ${host}.`);
    return disallowedPaths;
  } catch (err) {
    console.error(`[Robots Gate] Error retrieving robots.txt, default to allowing fetch:`, err);
    return [];
  }
}

/**
 * Validates crawl permission for a target URL.
 * Throws an error if disallowed by robots.txt.
 */
export async function checkCrawlPermission(targetUrl: string): Promise<void> {
  const urlObj = new URL(targetUrl);
  const path = urlObj.pathname + urlObj.search;
  const disallowedPaths = await getRobotsRules(targetUrl);

  for (const disallowRule of disallowedPaths) {
    if (isPathDisallowed(path, disallowRule)) {
      throw new Error(`Crawl forbidden by robots.txt rule: Disallow: ${disallowRule}`);
    }
  }
}

// Helper to manually inject rules for unit testing
export function mockInjectRobotsRules(targetUrl: string, disallowedPaths: string[]) {
  const urlObj = new URL(targetUrl);
  const host = `${urlObj.protocol}//${urlObj.host}`;
  robotsCache.set(host, {
    disallowedPaths,
    expiresAt: Date.now() + CACHE_DURATION_MS
  });
}

// Helper to clear robots.txt cache
export function clearRobotsCache() {
  robotsCache.clear();
}

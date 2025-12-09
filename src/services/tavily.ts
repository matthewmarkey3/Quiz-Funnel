import { tavily } from '@tavily/core';
import type { DataResult, TavilySearchResult, TavilyResponse } from '../types';

let tavilyClient: ReturnType<typeof tavily> | null = null;

// Query cache to avoid duplicate searches
const queryCache = new Map<string, TavilyResponse>();

/**
 * Initialize the Tavily client with API key
 */
export function initializeTavily(apiKey: string): void {
  tavilyClient = tavily({ apiKey });
}

/**
 * Check if Tavily is initialized
 */
export function isTavilyInitialized(): boolean {
  return tavilyClient !== null;
}

/**
 * Clear the query cache
 */
export function clearCache(): void {
  queryCache.clear();
}

/**
 * Generate a broader version of a query for fallback
 */
function broaderQuery(query: string): string {
  // Remove specific modifiers to make query broader
  let broader = query
    .replace(/\b(reddit|forum|2024|2025)\b/gi, '')
    .replace(/\b(best|top|how to|guide|review)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();

  // If query became too short, just add "overview"
  if (broader.split(' ').length < 2) {
    broader = `${broader} overview market`;
  }

  return broader;
}

/**
 * Search with Tavily, implementing caching and fallback logic
 * If results < 3, automatically retries with broader query
 */
export async function search(
  query: string,
  options: {
    maxResults?: number;
    searchDepth?: 'basic' | 'advanced';
    includeAnswer?: boolean;
  } = {}
): Promise<DataResult<TavilyResponse>> {
  if (!tavilyClient) {
    return { status: 'ERROR', message: 'Tavily not initialized. Please set your API key.' };
  }

  const { maxResults = 10, searchDepth = 'advanced', includeAnswer = false } = options;

  // Check cache first
  const cacheKey = `${query}:${maxResults}:${searchDepth}`;
  if (queryCache.has(cacheKey)) {
    return { status: 'SUCCESS', data: queryCache.get(cacheKey)! };
  }

  try {
    // First attempt with original query
    const response = await tavilyClient.search(query, {
      maxResults,
      searchDepth,
      includeAnswer,
    });

    const results: TavilySearchResult[] = response.results.map((r: { title?: string; url: string; content: string; score?: number }) => ({
      title: r.title || '',
      url: r.url,
      content: r.content,
      score: r.score || 0,
    }));

    // If we have enough results, cache and return
    if (results.length >= 3) {
      const tavilyResponse: TavilyResponse = { results, query };
      queryCache.set(cacheKey, tavilyResponse);
      return { status: 'SUCCESS', data: tavilyResponse };
    }

    // Fallback: Try broader query
    const broader = broaderQuery(query);
    if (broader !== query) {
      const fallbackResponse = await tavilyClient.search(broader, {
        maxResults,
        searchDepth,
        includeAnswer,
      });

      const fallbackResults: TavilySearchResult[] = fallbackResponse.results.map((r: { title?: string; url: string; content: string; score?: number }) => ({
        title: r.title || '',
        url: r.url,
        content: r.content,
        score: r.score || 0,
      }));

      // Combine original and fallback results, dedupe by URL
      const combinedResults = [...results];
      const seenUrls = new Set(results.map(r => r.url));

      for (const r of fallbackResults) {
        if (!seenUrls.has(r.url)) {
          combinedResults.push(r);
          seenUrls.add(r.url);
        }
      }

      if (combinedResults.length >= 3) {
        const tavilyResponse: TavilyResponse = { results: combinedResults, query };
        queryCache.set(cacheKey, tavilyResponse);
        return { status: 'SUCCESS', data: tavilyResponse };
      }

      // Still not enough? Return insufficient data
      if (combinedResults.length > 0) {
        const tavilyResponse: TavilyResponse = { results: combinedResults, query };
        queryCache.set(cacheKey, tavilyResponse);
        return {
          status: 'INSUFFICIENT_DATA',
          message: `Only found ${combinedResults.length} results for "${query}"`,
        };
      }
    }

    // No results at all
    if (results.length === 0) {
      return {
        status: 'INSUFFICIENT_DATA',
        message: `No results found for "${query}"`,
      };
    }

    // Return what we have
    const tavilyResponse: TavilyResponse = { results, query };
    queryCache.set(cacheKey, tavilyResponse);
    return { status: 'SUCCESS', data: tavilyResponse };

  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return { status: 'ERROR', message: `Tavily API error: ${message}` };
  }
}

/**
 * Batch search with concurrency control
 * Uses p-limit externally for rate limiting
 */
export async function batchSearch(
  queries: string[],
  options: {
    maxResults?: number;
    searchDepth?: 'basic' | 'advanced';
  } = {}
): Promise<DataResult<TavilyResponse>[]> {
  return Promise.all(queries.map(query => search(query, options)));
}

/**
 * Extract relevant snippets from search results
 */
export function extractSnippets(
  results: TavilySearchResult[],
  maxSnippets: number = 5
): string[] {
  return results
    .slice(0, maxSnippets)
    .map(r => `[${r.title}](${r.url}): ${r.content.slice(0, 300)}...`);
}

/**
 * Format search results for Gemini prompt
 */
export function formatResultsForPrompt(response: TavilyResponse): string {
  return response.results
    .map((r, i) => `
[Source ${i + 1}]
Title: ${r.title}
URL: ${r.url}
Content: ${r.content}
`)
    .join('\n---\n');
}

/**
 * AGENT A: "The Counter" (The Auditor)
 * Role: Find hard numbers - audience sizes, market volumes, sales figures
 */

import { generateStructuredOutput } from '../services/gemini';
import { search, formatResultsForPrompt } from '../services/tavily';
import type { DataResult, IdentityCard, CounterOutput, HardNumberItem } from '../types';
import { CounterOutputSchema } from '../types';

/**
 * Generate dynamic search queries for this identity
 */
function generateQueries(identity: IdentityCard): string[] {
  const baseTopic = identity.name.toLowerCase();
  const searchTerms = identity.searchQueryVector.slice(0, 2).join(' OR ');

  return [
    `"${baseTopic}" market size statistics 2024`,
    `${searchTerms} number of students members customers`,
    `${baseTopic} industry revenue sales figures`,
  ];
}

/**
 * Run the Counter agent
 */
export async function runCounter(
  identity: IdentityCard,
  onLog: (message: string) => void
): Promise<DataResult<CounterOutput>> {
  onLog(`[Counter] Starting analysis for: ${identity.name}`);

  // Generate and execute search queries
  const queries = generateQueries(identity);
  onLog(`[Counter] Running ${queries.length} search queries...`);

  const searchResults: string[] = [];

  for (const query of queries) {
    const result = await search(query);
    if (result.status === 'SUCCESS') {
      searchResults.push(formatResultsForPrompt(result.data));
      onLog(`[Counter] Found ${result.data.results.length} results for: ${query.slice(0, 50)}...`);
    } else {
      onLog(`[Counter] Warning: ${result.status} for query: ${query.slice(0, 50)}...`);
    }
  }

  if (searchResults.length === 0) {
    return {
      status: 'INSUFFICIENT_DATA',
      message: 'No search results found for counter analysis',
    };
  }

  // Build the prompt for Gemini
  const prompt = `You are "The Counter" - a market research analyst focused on finding HARD NUMBERS.

TARGET IDENTITY: ${identity.name}
RATIONALE: ${identity.rationale}

SEARCH RESULTS:
${searchResults.join('\n\n---\n\n')}

YOUR TASK:
Extract ALL hard numbers from the search results that indicate:
- Audience size (number of people, students, members, subscribers)
- Market volume (units sold, market size)
- Revenue figures
- Growth percentages

CRITICAL RULES:
1. Only include numbers that represent COUNTABLE things (people, sales, units)
2. Do NOT include prices, years, or percentages as "count"
3. Mark confidence as "VERIFIED" only if the source explicitly states the number
4. Mark as "ESTIMATED" if you're extrapolating or the source is unclear
5. Always include the sourceUrl from the search results

Return a JSON object with this EXACT structure:
{
  "hardNumbers": [
    {
      "label": "Description of what this number represents",
      "count": 12345,
      "sourceUrl": "https://...",
      "confidence": "VERIFIED" or "ESTIMATED"
    }
  ]
}

Return at least 3 hard numbers if possible. If you cannot find any reliable numbers, return an empty array.`;

  onLog(`[Counter] Analyzing data with Gemini...`);

  const result = await generateStructuredOutput<CounterOutput>(
    prompt,
    CounterOutputSchema,
    `Counter agent for ${identity.name}`
  );

  if (result.status === 'SUCCESS') {
    onLog(`[Counter] Found ${result.data.hardNumbers.length} hard numbers`);

    // Validate numbers - filter out any that look like prices or years
    const validNumbers = result.data.hardNumbers.filter((item: HardNumberItem) => {
      const label = item.label.toLowerCase();
      const isPrice = label.includes('price') || label.includes('cost') || label.includes('$');
      const isYear = item.count >= 1900 && item.count <= 2030;
      return !isPrice && !isYear;
    });

    return {
      status: 'SUCCESS',
      data: { hardNumbers: validNumbers },
    };
  }

  return result;
}

/**
 * Calculate total audience signal from hard numbers
 */
export function calculateSignalCount(output: CounterOutput): number {
  const audienceLabels = ['student', 'member', 'subscriber', 'user', 'customer', 'owner', 'participant', 'follower'];

  return output.hardNumbers
    .filter(item => {
      const label = item.label.toLowerCase();
      const isAudience = audienceLabels.some(al => label.includes(al));
      const isVerified = item.confidence === 'VERIFIED';
      return isAudience && isVerified;
    })
    .reduce((sum, item) => sum + item.count, 0);
}

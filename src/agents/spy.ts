/**
 * AGENT B: "The Spy" (The Psychologist)
 * Role: Find hidden pain - real customer complaints, frustrations, desires
 */

import { generateStructuredOutput } from '../services/gemini';
import { search, formatResultsForPrompt } from '../services/tavily';
import type { DataResult, IdentityCard, SpyOutput } from '../types';
import { SpyOutputSchema } from '../types';

/**
 * Generate dynamic search queries for finding customer pain
 */
function generateQueries(identity: IdentityCard): string[] {
  const baseTopic = identity.name.toLowerCase();
  const searchTerms = identity.searchQueryVector.slice(0, 2).join(' ');

  return [
    `"${baseTopic}" problems frustrations reddit`,
    `${searchTerms} complaints reviews negative`,
    `"${baseTopic}" struggle help needed forum`,
    `${searchTerms} expensive difficult hate`,
  ];
}

/**
 * Run the Spy agent
 */
export async function runSpy(
  identity: IdentityCard,
  onLog: (message: string) => void
): Promise<DataResult<SpyOutput>> {
  onLog(`[Spy] Starting pain analysis for: ${identity.name}`);

  // Generate and execute search queries
  const queries = generateQueries(identity);
  onLog(`[Spy] Running ${queries.length} search queries for customer voice...`);

  const searchResults: string[] = [];

  for (const query of queries) {
    const result = await search(query);
    if (result.status === 'SUCCESS') {
      searchResults.push(formatResultsForPrompt(result.data));
      onLog(`[Spy] Found ${result.data.results.length} results for: ${query.slice(0, 50)}...`);
    } else {
      onLog(`[Spy] Warning: ${result.status} for query: ${query.slice(0, 50)}...`);
    }
  }

  if (searchResults.length === 0) {
    return {
      status: 'INSUFFICIENT_DATA',
      message: 'No search results found for voice of customer analysis',
    };
  }

  // Build the prompt for Gemini
  const prompt = `You are "The Spy" - a psychologist-researcher who uncovers hidden customer pain.

TARGET IDENTITY: ${identity.name}
RATIONALE: ${identity.rationale}

SEARCH RESULTS:
${searchResults.join('\n\n---\n\n')}

YOUR TASK:
Extract REAL quotes and paraphrases that reveal customer pain points. Look for:
- Complaints and frustrations
- Fears and anxieties
- Unmet needs and desires
- Things they find expensive or difficult
- Emotional struggles related to this niche

PAIN TYPE CLASSIFICATION:
- FINANCIAL: Money problems, affordability, cost concerns, budget struggles
- EMOTIONAL: Frustration, anxiety, embarrassment, fear, stress, overwhelm
- PHYSICAL: Time constraints, effort required, physical difficulty, health concerns

CRITICAL RULES:
1. Use actual quotes when possible (mark with quotation marks)
2. Paraphrase if exact quote isn't available but pain is clear
3. Always include sourceUrl from the search results
4. Focus on pain that a product/service could solve
5. Avoid generic complaints - find specific, actionable pain

Return a JSON object with this EXACT structure:
{
  "voiceOfCustomer": [
    {
      "quote": "The actual quote or close paraphrase",
      "sourceUrl": "https://...",
      "painType": "FINANCIAL" or "EMOTIONAL" or "PHYSICAL"
    }
  ]
}

Return at least 5 quotes/pain points if possible.`;

  onLog(`[Spy] Analyzing customer pain with Gemini...`);

  const result = await generateStructuredOutput<SpyOutput>(
    prompt,
    SpyOutputSchema,
    `Spy agent for ${identity.name}`
  );

  if (result.status === 'SUCCESS') {
    onLog(`[Spy] Found ${result.data.voiceOfCustomer.length} pain points`);
  }

  return result;
}

/**
 * Categorize pain points by type
 */
export function categorizePain(output: SpyOutput): {
  financial: number;
  emotional: number;
  physical: number;
} {
  return {
    financial: output.voiceOfCustomer.filter(v => v.painType === 'FINANCIAL').length,
    emotional: output.voiceOfCustomer.filter(v => v.painType === 'EMOTIONAL').length,
    physical: output.voiceOfCustomer.filter(v => v.painType === 'PHYSICAL').length,
  };
}

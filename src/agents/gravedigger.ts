/**
 * AGENT D: "The Gravedigger" (The Risk Analyst)
 * Role: Find failures, risks, and reasons why this niche might fail
 */

import { generateStructuredOutput } from '../services/gemini';
import { search, formatResultsForPrompt } from '../services/tavily';
import type { DataResult, IdentityCard, GravediggerOutput } from '../types';
import { GravediggerOutputSchema } from '../types';

/**
 * Generate dynamic search queries for finding risks and failures
 */
function generateQueries(identity: IdentityCard): string[] {
  const baseTopic = identity.name.toLowerCase();
  const searchTerms = identity.searchQueryVector.slice(0, 2).join(' OR ');

  return [
    `"${baseTopic}" business failed why closed`,
    `${searchTerms} scam problems lawsuit`,
    `"${baseTopic}" market decline dying industry`,
    `${searchTerms} competition saturated oversupply`,
    `"${baseTopic}" risks challenges barriers`,
  ];
}

/**
 * Run the Gravedigger agent
 */
export async function runGravedigger(
  identity: IdentityCard,
  onLog: (message: string) => void
): Promise<DataResult<GravediggerOutput>> {
  onLog(`[Gravedigger] Starting risk analysis for: ${identity.name}`);

  // Generate and execute search queries
  const queries = generateQueries(identity);
  onLog(`[Gravedigger] Running ${queries.length} search queries for risks...`);

  const searchResults: string[] = [];

  for (const query of queries) {
    const result = await search(query);
    if (result.status === 'SUCCESS') {
      searchResults.push(formatResultsForPrompt(result.data));
      onLog(`[Gravedigger] Found ${result.data.results.length} results for: ${query.slice(0, 50)}...`);
    } else {
      onLog(`[Gravedigger] Warning: ${result.status} for query: ${query.slice(0, 50)}...`);
    }
  }

  if (searchResults.length === 0) {
    return {
      status: 'INSUFFICIENT_DATA',
      message: 'No search results found for risk analysis',
    };
  }

  // Build the prompt for Gemini
  const prompt = `You are "The Gravedigger" - a cynical risk analyst whose job is to KILL bad ideas.

TARGET IDENTITY: ${identity.name}
RATIONALE: ${identity.rationale}

SEARCH RESULTS:
${searchResults.join('\n\n---\n\n')}

YOUR TASK:
Find reasons why entering this market could FAIL. Be hostile. Look for:

KILL CRITERIA (reasons to abandon this niche):
- Market saturation or decline
- Legal/regulatory barriers
- High competition from established players
- Low margins or race to bottom
- Seasonal or fad-driven demand
- High customer acquisition costs
- Trust issues or scam associations

FAILURE PATTERNS:
- Examples of businesses that failed in this space
- Common mistakes that lead to failure
- Structural problems with the market

RISK LEVEL DETERMINATION:
- LOW: Minor obstacles, generally favorable conditions
- MED: Some concerns but manageable with good execution
- HIGH: Significant red flags, proceed with extreme caution
- CRITICAL: Major dealbreakers, strongly recommend avoiding

Return a JSON object with this EXACT structure:
{
  "killCriteria": [
    "Specific reason #1 why this could fail",
    "Specific reason #2 why this could fail",
    "Specific reason #3 why this could fail"
  ],
  "riskLevel": "LOW" or "MED" or "HIGH" or "CRITICAL",
  "failurePatterns": [
    "Pattern or example of failure in this space"
  ]
}

Be specific. Generic risks like "competition exists" are not helpful.
Include at least 3 kill criteria.`;

  onLog(`[Gravedigger] Analyzing risks with Gemini...`);

  const result = await generateStructuredOutput<GravediggerOutput>(
    prompt,
    GravediggerOutputSchema,
    `Gravedigger agent for ${identity.name}`
  );

  if (result.status === 'SUCCESS') {
    onLog(`[Gravedigger] Risk Level: ${result.data.riskLevel}`);
    onLog(`[Gravedigger] Found ${result.data.killCriteria.length} kill criteria`);
  }

  return result;
}

/**
 * Check if risk level should cap the verdict
 */
export function shouldCapVerdict(riskLevel: 'LOW' | 'MED' | 'HIGH' | 'CRITICAL'): boolean {
  return riskLevel === 'HIGH' || riskLevel === 'CRITICAL';
}

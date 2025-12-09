/**
 * AGENT C: "The Media Buyer" (The Wallet)
 * Role: Analyze commercial intent & pricing in the market
 */

import { generateStructuredOutput } from '../services/gemini';
import { search, formatResultsForPrompt } from '../services/tavily';
import type { DataResult, IdentityCard, MediaBuyerOutput } from '../types';
import { MediaBuyerOutputSchema } from '../types';

/**
 * Generate dynamic search queries for pricing and commercial intent
 */
function generateQueries(identity: IdentityCard): string[] {
  const baseTopic = identity.name.toLowerCase();
  const searchTerms = identity.searchQueryVector.slice(0, 2).join(' OR ');

  return [
    `"${baseTopic}" price cost how much`,
    `${searchTerms} buy purchase pricing`,
    `best ${baseTopic} products services reviews price`,
    `${searchTerms} course program membership cost`,
  ];
}

/**
 * Run the Media Buyer agent
 */
export async function runMediaBuyer(
  identity: IdentityCard,
  onLog: (message: string) => void
): Promise<DataResult<MediaBuyerOutput>> {
  onLog(`[MediaBuyer] Starting pricing analysis for: ${identity.name}`);

  // Generate and execute search queries
  const queries = generateQueries(identity);
  onLog(`[MediaBuyer] Running ${queries.length} search queries for pricing data...`);

  const searchResults: string[] = [];

  for (const query of queries) {
    const result = await search(query);
    if (result.status === 'SUCCESS') {
      searchResults.push(formatResultsForPrompt(result.data));
      onLog(`[MediaBuyer] Found ${result.data.results.length} results for: ${query.slice(0, 50)}...`);
    } else {
      onLog(`[MediaBuyer] Warning: ${result.status} for query: ${query.slice(0, 50)}...`);
    }
  }

  if (searchResults.length === 0) {
    return {
      status: 'INSUFFICIENT_DATA',
      message: 'No search results found for pricing analysis',
    };
  }

  // Build the prompt for Gemini
  const prompt = `You are "The Media Buyer" - a commercial analyst focused on pricing and market value.

TARGET IDENTITY: ${identity.name}
RATIONALE: ${identity.rationale}

SEARCH RESULTS:
${searchResults.join('\n\n---\n\n')}

YOUR TASK:
Analyze the commercial landscape for this niche:
1. Determine the AVERAGE market price for products/services
2. Identify the price RANGE (low to high)
3. Note key commercial signals (spending indicators)

PRICING ANALYSIS:
- Look for actual product prices, course fees, membership costs
- Consider both B2C and B2B pricing if applicable
- Account for different tiers (budget vs premium)
- Convert all prices to USD if in other currencies

COMMERCIAL SIGNALS TO IDENTIFY:
- High buyer intent keywords in the content
- Mentions of premium willingness
- Recurring revenue potential (subscriptions, memberships)
- High-ticket item presence

Return a JSON object with this EXACT structure:
{
  "averageMarketPrice": 150,
  "priceRange": {
    "low": 29,
    "high": 500
  },
  "commercialSignals": [
    "Signal 1 - specific observation about spending",
    "Signal 2 - another commercial indicator"
  ]
}

Notes:
- averageMarketPrice should be a reasonable middle-ground
- Include at least 3 commercial signals
- Use whole numbers for prices`;

  onLog(`[MediaBuyer] Analyzing pricing with Gemini...`);

  const result = await generateStructuredOutput<MediaBuyerOutput>(
    prompt,
    MediaBuyerOutputSchema,
    `MediaBuyer agent for ${identity.name}`
  );

  if (result.status === 'SUCCESS') {
    onLog(`[MediaBuyer] Average price: $${result.data.averageMarketPrice}`);
    onLog(`[MediaBuyer] Price range: $${result.data.priceRange.low} - $${result.data.priceRange.high}`);
  }

  return result;
}

/**
 * Calculate potential revenue metrics
 */
export function calculateRevenuePotential(
  avgPrice: number,
  audienceSize: number
): { conservative: number; optimistic: number } {
  // Conservative: 0.1% conversion rate
  // Optimistic: 0.5% conversion rate
  return {
    conservative: Math.round(avgPrice * audienceSize * 0.001),
    optimistic: Math.round(avgPrice * audienceSize * 0.005),
  };
}

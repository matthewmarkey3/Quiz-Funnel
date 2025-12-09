/**
 * PHASE 4: "The Strategist" (Synthesis & Scoring)
 * Role: Synthesize all agent data into a final verdict
 */

import { generateStructuredOutput } from '../services/gemini';
import type {
  DataResult,
  IdentityCard,
  CounterOutput,
  SpyOutput,
  MediaBuyerOutput,
  GravediggerOutput,
  StrategistOutput,
  Verdict
} from '../types';
import { StrategistOutputSchema } from '../types';
import { calculateSignalCount } from './counter';
import { shouldCapVerdict } from './gravedigger';

interface StrategyInput {
  identity: IdentityCard;
  counter: DataResult<CounterOutput>;
  spy: DataResult<SpyOutput>;
  mediaBuyer: DataResult<MediaBuyerOutput>;
  gravedigger: DataResult<GravediggerOutput>;
}

/**
 * Check if any agent has insufficient data
 */
function hasDataGap(input: StrategyInput): boolean {
  return (
    input.counter.status === 'INSUFFICIENT_DATA' ||
    input.spy.status === 'INSUFFICIENT_DATA' ||
    input.mediaBuyer.status === 'INSUFFICIENT_DATA' ||
    input.gravedigger.status === 'INSUFFICIENT_DATA'
  );
}

/**
 * Calculate signal count from counter output
 */
function getSignalCount(counter: DataResult<CounterOutput>): number {
  if (counter.status !== 'SUCCESS') return 0;
  return calculateSignalCount(counter.data);
}

/**
 * Calculate revenue bands
 */
function calculateRevenueBands(
  avgPrice: number,
  signalCount: number
): { conservative: number; optimistic: number } {
  return {
    conservative: Math.round(avgPrice * signalCount * 0.001),
    optimistic: Math.round(avgPrice * signalCount * 0.005),
  };
}

/**
 * Determine verdict based on data
 */
function determineVerdict(input: StrategyInput): Verdict {
  // Data gap rule
  if (hasDataGap(input)) {
    return 'NO-GO';
  }

  // Check risk level - caps at CAUTION if HIGH or CRITICAL
  if (input.gravedigger.status === 'SUCCESS') {
    if (shouldCapVerdict(input.gravedigger.data.riskLevel)) {
      return 'CAUTION';
    }
  }

  // Calculate score based on available data
  let score = 50; // Base score

  // Signal count impact
  const signalCount = getSignalCount(input.counter);
  if (signalCount > 100000) score += 20;
  else if (signalCount > 50000) score += 15;
  else if (signalCount > 10000) score += 10;
  else if (signalCount > 1000) score += 5;
  else if (signalCount < 100) score -= 10;

  // Pain points impact
  if (input.spy.status === 'SUCCESS') {
    const painCount = input.spy.data.voiceOfCustomer.length;
    if (painCount >= 5) score += 10;
    else if (painCount >= 3) score += 5;
    else if (painCount < 2) score -= 5;
  }

  // Price impact
  if (input.mediaBuyer.status === 'SUCCESS') {
    const avgPrice = input.mediaBuyer.data.averageMarketPrice;
    if (avgPrice > 200) score += 10;
    else if (avgPrice > 50) score += 5;
    else if (avgPrice < 20) score -= 5;
  }

  // Risk level impact
  if (input.gravedigger.status === 'SUCCESS') {
    const risk = input.gravedigger.data.riskLevel;
    if (risk === 'LOW') score += 10;
    else if (risk === 'MED') score += 0;
    else if (risk === 'HIGH') score -= 15;
    else if (risk === 'CRITICAL') score -= 30;
  }

  // Map score to verdict
  if (score >= 80) return 'STRONG GO';
  if (score >= 65) return 'GO';
  if (score >= 45) return 'CAUTION';
  if (score >= 30) return 'NO-GO';
  return 'HARD NO';
}

/**
 * Generate Golden Ticket (Ahrefs Boolean Search Strings)
 */
function generateGoldenTicket(identity: IdentityCard): {
  tof: string;
  buyer: string;
  competitor: string;
} {
  const niche = identity.name.toLowerCase().replace(/^the\s+/i, '');
  const terms = identity.searchQueryVector.slice(0, 2);

  return {
    tof: `("how to" OR "guide" OR "tips" OR "beginner") AND ("${niche}" OR "${terms[0] || niche}")`,
    buyer: `("best" OR "review" OR "price" OR "buy") AND ("${niche}" OR "${terms[0] || niche}")`,
    competitor: `("alternative to" OR "vs" OR "compared to") AND ("${niche}" OR "${terms[0] || niche}")`,
  };
}

/**
 * Run the Strategist
 */
export async function runStrategist(
  input: StrategyInput,
  onLog: (message: string) => void
): Promise<DataResult<StrategistOutput>> {
  onLog(`[Strategist] Synthesizing all data for: ${input.identity.name}`);

  // Calculate metrics
  const signalCount = getSignalCount(input.counter);
  const avgPrice = input.mediaBuyer.status === 'SUCCESS'
    ? input.mediaBuyer.data.averageMarketPrice
    : 0;
  const revenueBands = calculateRevenueBands(avgPrice, signalCount);

  // Pre-calculate verdict using rules
  const ruleBasedVerdict = determineVerdict(input);

  // Check for complete data gap
  if (hasDataGap(input)) {
    return {
      status: 'SUCCESS',
      data: {
        verdict: 'NO-GO',
        hook: 'Insufficient data to make a recommendation.',
        revenueBands: { conservative: 0, optimistic: 0 },
        signalCount: 0,
        goldenTicket: generateGoldenTicket(input.identity),
        reasoning: 'One or more agents returned insufficient data. Cannot make a reliable assessment.',
      },
    };
  }

  // Build context for Gemini
  const counterSummary = input.counter.status === 'SUCCESS'
    ? `Hard Numbers: ${input.counter.data.hardNumbers.map(h => `${h.label}: ${h.count.toLocaleString()}`).join(', ')}`
    : 'Counter: No data';

  const spySummary = input.spy.status === 'SUCCESS'
    ? `Pain Points: ${input.spy.data.voiceOfCustomer.slice(0, 3).map(v => `"${v.quote.slice(0, 50)}..." (${v.painType})`).join('; ')}`
    : 'Spy: No data';

  const mediaBuyerSummary = input.mediaBuyer.status === 'SUCCESS'
    ? `Avg Price: $${avgPrice}, Range: $${input.mediaBuyer.data.priceRange.low}-$${input.mediaBuyer.data.priceRange.high}`
    : 'Media Buyer: No data';

  const gravediggerSummary = input.gravedigger.status === 'SUCCESS'
    ? `Risk: ${input.gravedigger.data.riskLevel}, Kill Criteria: ${input.gravedigger.data.killCriteria.slice(0, 2).join('; ')}`
    : 'Gravedigger: No data';

  const prompt = `You are "The Strategist" - the final arbiter who synthesizes market research into actionable verdicts.

TARGET IDENTITY: ${input.identity.name}
RATIONALE: ${input.identity.rationale}

AGENT REPORTS:
${counterSummary}
${spySummary}
${mediaBuyerSummary}
${gravediggerSummary}

CALCULATED METRICS:
- Signal Count (Verified Audience): ${signalCount.toLocaleString()}
- Average Market Price: $${avgPrice}
- Conservative Revenue (0.1% conversion): $${revenueBands.conservative.toLocaleString()}
- Optimistic Revenue (0.5% conversion): $${revenueBands.optimistic.toLocaleString()}
- Pre-calculated Verdict: ${ruleBasedVerdict}

YOUR TASK:
1. Synthesize all agent data into a final recommendation
2. Write a compelling 1-sentence "Hook" (value proposition for this niche)
3. Provide reasoning for your verdict

VERDICT OPTIONS:
- STRONG GO: Exceptional opportunity, clear path to profitability
- GO: Good opportunity with manageable risks
- CAUTION: Potential exists but significant concerns
- NO-GO: Too many red flags, not recommended
- HARD NO: Critical issues, avoid entirely

IMPORTANT RULES:
- If Risk Level is HIGH or CRITICAL, verdict MUST be CAUTION or lower
- If any agent had INSUFFICIENT_DATA, note this in reasoning
- Be specific in reasoning - reference actual data points

Return a JSON object with this EXACT structure:
{
  "verdict": "${ruleBasedVerdict}",
  "hook": "One compelling sentence about the opportunity",
  "revenueBands": {
    "conservative": ${revenueBands.conservative},
    "optimistic": ${revenueBands.optimistic}
  },
  "signalCount": ${signalCount},
  "goldenTicket": {
    "tof": "${generateGoldenTicket(input.identity).tof}",
    "buyer": "${generateGoldenTicket(input.identity).buyer}",
    "competitor": "${generateGoldenTicket(input.identity).competitor}"
  },
  "reasoning": "Your detailed reasoning here"
}`;

  onLog(`[Strategist] Generating final verdict with Gemini...`);

  const result = await generateStructuredOutput<StrategistOutput>(
    prompt,
    StrategistOutputSchema,
    `Strategist for ${input.identity.name}`
  );

  if (result.status === 'SUCCESS') {
    onLog(`[Strategist] Verdict: ${result.data.verdict}`);
    onLog(`[Strategist] Hook: ${result.data.hook}`);
  }

  return result;
}

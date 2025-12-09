/**
 * Main Orchestrator - Controls the flow through all phases
 */

import pLimit from 'p-limit';
import { generateStructuredOutput } from './gemini';
import { search, formatResultsForPrompt } from './tavily';
import { runCounter, runSpy, runMediaBuyer, runGravedigger, runStrategist } from '../agents';
import type {
  DataResult,
  IdentityCard,
  IdentityResult,
  LandscapeScan,
  FractureResponse,
  LogEntry,
} from '../types';
import { LandscapeScanSchema, FractureResponseSchema } from '../types';

// Concurrency limit for Tavily calls
const tavilyLimit = pLimit(5);

/**
 * Generate a unique ID
 */
function generateId(): string {
  return Math.random().toString(36).substring(2, 15);
}

/**
 * Create a log entry
 */
export function createLogEntry(
  agent: string,
  action: string,
  status: LogEntry['status'],
  details?: string
): LogEntry {
  return {
    id: generateId(),
    timestamp: new Date(),
    agent,
    action,
    status,
    details,
  };
}

/**
 * PHASE 0: Landscape Scan
 * Performs broad search to understand the topic landscape
 */
export async function runPhase0(
  seedTopic: string,
  onLog: (entry: LogEntry) => void
): Promise<DataResult<LandscapeScan>> {
  onLog(createLogEntry('Radar', `Starting landscape scan for: "${seedTopic}"`, 'INFO'));

  const queries = [
    `biggest problems in ${seedTopic} industry reddit`,
    `most expensive hobbies in ${seedTopic}`,
    `growing trends in ${seedTopic} 2025`,
  ];

  const searchResults: string[] = [];

  for (const query of queries) {
    onLog(createLogEntry('Radar', `Searching: ${query.slice(0, 50)}...`, 'INFO'));

    const result = await tavilyLimit(() => search(query));

    if (result.status === 'SUCCESS') {
      searchResults.push(formatResultsForPrompt(result.data));
      onLog(createLogEntry('Radar', `Found ${result.data.results.length} results`, 'SUCCESS'));
    } else {
      onLog(createLogEntry('Radar', `Search warning: ${result.message}`, 'WARNING'));
    }
  }

  if (searchResults.length === 0) {
    onLog(createLogEntry('Radar', 'No search results found', 'ERROR'));
    return {
      status: 'INSUFFICIENT_DATA',
      message: 'Could not gather landscape data',
    };
  }

  const prompt = `Analyze the following search results about "${seedTopic}" and provide a landscape summary.

SEARCH RESULTS:
${searchResults.join('\n\n---\n\n')}

Provide a structured analysis with:
1. A summary of the overall landscape (2-3 sentences)
2. Key trends emerging in this space (3-5 items)
3. Major pain points people experience (3-5 items)
4. Areas where people spend significant money (3-5 items)

Return a JSON object:
{
  "summary": "Overall landscape summary here",
  "keyTrends": ["trend 1", "trend 2", "trend 3"],
  "painPoints": ["pain 1", "pain 2", "pain 3"],
  "highSpendingAreas": ["area 1", "area 2", "area 3"]
}`;

  onLog(createLogEntry('Radar', 'Analyzing landscape with AI...', 'INFO'));

  const result = await generateStructuredOutput<LandscapeScan>(
    prompt,
    LandscapeScanSchema,
    'Phase 0 Landscape Scan'
  );

  if (result.status === 'SUCCESS') {
    onLog(createLogEntry('Radar', 'Landscape scan complete', 'SUCCESS'));
  } else {
    onLog(createLogEntry('Radar', `Landscape scan failed: ${result.message}`, 'ERROR'));
  }

  return result;
}

/**
 * PHASE 1: Fracture
 * Breaks the topic into distinct sub-identities
 */
export async function runPhase1(
  seedTopic: string,
  landscapeScan: LandscapeScan,
  onLog: (entry: LogEntry) => void
): Promise<DataResult<FractureResponse>> {
  onLog(createLogEntry('Fracture', 'Breaking topic into sub-identities...', 'INFO'));

  const prompt = `Based on the landscape scan, break the topic "${seedTopic}" into distinct sub-identities.

LANDSCAPE SUMMARY:
${landscapeScan.summary}

KEY TRENDS:
${landscapeScan.keyTrends.map(t => `- ${t}`).join('\n')}

PAIN POINTS:
${landscapeScan.painPoints.map(p => `- ${p}`).join('\n')}

HIGH SPENDING AREAS:
${landscapeScan.highSpendingAreas.map(a => `- ${a}`).join('\n')}

YOUR TASK:
Identify 3 to 7 distinct "sub-identities" - specific customer segments with HIGH SPENDING POWER or HIGH PAIN.

For each identity, provide:
1. A memorable name (e.g., "The Dressage Mom", "The Weekend Warrior")
2. Why this segment is worth targeting (rationale)
3. 3-5 search queries that would find this exact audience

Focus on:
- Segments that spend significant money
- Groups with intense, solvable pain
- Niches with passionate communities

Return a JSON object:
{
  "identities": [
    {
      "id": "unique-id-1",
      "name": "The Identity Name",
      "rationale": "Why this segment matters and has potential",
      "searchQueryVector": ["query 1", "query 2", "query 3"]
    }
  ]
}

Generate between 3 and 7 identities.`;

  const result = await generateStructuredOutput<FractureResponse>(
    prompt,
    FractureResponseSchema,
    'Phase 1 Fracture'
  );

  if (result.status === 'SUCCESS') {
    // Ensure each identity has a unique ID
    result.data.identities = result.data.identities.map((identity, index) => ({
      ...identity,
      id: identity.id || `identity-${index}-${generateId()}`,
    }));

    onLog(createLogEntry(
      'Fracture',
      `Identified ${result.data.identities.length} sub-identities`,
      'SUCCESS'
    ));

    for (const identity of result.data.identities) {
      onLog(createLogEntry('Fracture', `→ ${identity.name}`, 'INFO', identity.rationale));
    }
  } else {
    onLog(createLogEntry('Fracture', `Fracture failed: ${result.message}`, 'ERROR'));
  }

  return result;
}

/**
 * PHASE 3: Swarm
 * Runs all 4 agents in parallel for selected identities
 */
export async function runPhase3(
  identities: IdentityCard[],
  onLog: (entry: LogEntry) => void
): Promise<IdentityResult[]> {
  onLog(createLogEntry('Swarm', `Launching swarm for ${identities.length} identities`, 'INFO'));

  const results: IdentityResult[] = [];

  // Process each identity
  for (const identity of identities) {
    onLog(createLogEntry('Swarm', `Processing: ${identity.name}`, 'INFO'));

    // Create a log function that creates proper entries
    const agentLog = (message: string) => {
      const match = message.match(/^\[(\w+)\]\s*(.*)$/);
      if (match) {
        const [, agent, action] = match;
        onLog(createLogEntry(agent, action, 'INFO'));
      } else {
        onLog(createLogEntry('Swarm', message, 'INFO'));
      }
    };

    // Run all 4 agents in parallel with rate limiting
    const [counterResult, spyResult, mediaBuyerResult, gravediggerResult] = await Promise.all([
      tavilyLimit(() => runCounter(identity, agentLog)),
      tavilyLimit(() => runSpy(identity, agentLog)),
      tavilyLimit(() => runMediaBuyer(identity, agentLog)),
      tavilyLimit(() => runGravedigger(identity, agentLog)),
    ]);

    // Phase 4: Run strategist with all data
    onLog(createLogEntry('Swarm', `Running strategist for: ${identity.name}`, 'INFO'));

    const strategistResult = await runStrategist(
      {
        identity,
        counter: counterResult,
        spy: spyResult,
        mediaBuyer: mediaBuyerResult,
        gravedigger: gravediggerResult,
      },
      agentLog
    );

    results.push({
      identity,
      counter: counterResult,
      spy: spyResult,
      mediaBuyer: mediaBuyerResult,
      gravedigger: gravediggerResult,
      strategist: strategistResult,
    });

    onLog(createLogEntry(
      'Swarm',
      `Completed: ${identity.name}`,
      'SUCCESS',
      strategistResult.status === 'SUCCESS' ? `Verdict: ${strategistResult.data.verdict}` : undefined
    ));
  }

  onLog(createLogEntry('Swarm', 'All identities processed', 'SUCCESS'));

  return results;
}

/**
 * Estimate cost for selected identities
 */
export function estimateCost(selectedCount: number): number {
  // Rough estimate: ~$0.10-0.20 per identity for API calls
  // 4 agents x ~3 searches each x $0.01 per search = $0.12
  // Plus Gemini calls ~$0.05
  const costPerIdentity = 0.17;
  return Math.round(selectedCount * costPerIdentity * 100) / 100;
}

import { z } from 'zod';

// ==================== CORE RESULT TYPE ====================
// Generic type for agent results to handle failures gracefully
export type DataResult<T> =
  | { status: 'SUCCESS'; data: T }
  | { status: 'INSUFFICIENT_DATA'; message: string }
  | { status: 'ERROR'; message: string };

// ==================== PHASE 0: LANDSCAPE SCAN ====================
export const LandscapeScanSchema = z.object({
  summary: z.string(),
  keyTrends: z.array(z.string()),
  painPoints: z.array(z.string()),
  highSpendingAreas: z.array(z.string()),
});

export type LandscapeScan = z.infer<typeof LandscapeScanSchema>;

// ==================== PHASE 1: FRACTURE - IDENTITY CARDS ====================
export const IdentityCardSchema = z.object({
  id: z.string(),
  name: z.string(),
  rationale: z.string(),
  searchQueryVector: z.array(z.string()),
  estimatedCost: z.number().optional(),
});

export type IdentityCard = z.infer<typeof IdentityCardSchema>;

export const FractureResponseSchema = z.object({
  identities: z.array(IdentityCardSchema).min(3).max(7),
});

export type FractureResponse = z.infer<typeof FractureResponseSchema>;

// ==================== PHASE 3: AGENT OUTPUTS ====================

// Agent A: The Counter (Auditor)
export const HardNumberItemSchema = z.object({
  label: z.string(),
  count: z.number(),
  sourceUrl: z.string(),
  confidence: z.enum(['VERIFIED', 'ESTIMATED']),
});

export type HardNumberItem = z.infer<typeof HardNumberItemSchema>;

export const CounterOutputSchema = z.object({
  hardNumbers: z.array(HardNumberItemSchema),
});

export type CounterOutput = z.infer<typeof CounterOutputSchema>;

// Agent B: The Spy (Psychologist)
export const VoiceOfCustomerItemSchema = z.object({
  quote: z.string(),
  sourceUrl: z.string(),
  painType: z.enum(['FINANCIAL', 'EMOTIONAL', 'PHYSICAL']),
});

export type VoiceOfCustomerItem = z.infer<typeof VoiceOfCustomerItemSchema>;

export const SpyOutputSchema = z.object({
  voiceOfCustomer: z.array(VoiceOfCustomerItemSchema),
});

export type SpyOutput = z.infer<typeof SpyOutputSchema>;

// Agent C: The Media Buyer (Wallet)
export const MediaBuyerOutputSchema = z.object({
  averageMarketPrice: z.number(),
  priceRange: z.object({
    low: z.number(),
    high: z.number(),
  }),
  commercialSignals: z.array(z.string()),
});

export type MediaBuyerOutput = z.infer<typeof MediaBuyerOutputSchema>;

// Agent D: The Gravedigger (Risk Analyst)
export const GravediggerOutputSchema = z.object({
  killCriteria: z.array(z.string()),
  riskLevel: z.enum(['LOW', 'MED', 'HIGH', 'CRITICAL']),
  failurePatterns: z.array(z.string()).optional(),
});

export type GravediggerOutput = z.infer<typeof GravediggerOutputSchema>;

// ==================== PHASE 4: STRATEGIST OUTPUT ====================
export const VerdictSchema = z.enum(['STRONG GO', 'GO', 'CAUTION', 'NO-GO', 'HARD NO']);
export type Verdict = z.infer<typeof VerdictSchema>;

export const GoldenTicketSchema = z.object({
  tof: z.string(), // Top of Funnel - Informational
  buyer: z.string(), // Commercial Intent
  competitor: z.string(), // VS queries
});

export type GoldenTicket = z.infer<typeof GoldenTicketSchema>;

export const StrategistOutputSchema = z.object({
  verdict: VerdictSchema,
  hook: z.string(),
  revenueBands: z.object({
    conservative: z.number(),
    optimistic: z.number(),
  }),
  signalCount: z.number(),
  goldenTicket: GoldenTicketSchema,
  reasoning: z.string(),
});

export type StrategistOutput = z.infer<typeof StrategistOutputSchema>;

// ==================== AGGREGATED IDENTITY RESULT ====================
export interface IdentityResult {
  identity: IdentityCard;
  counter: DataResult<CounterOutput>;
  spy: DataResult<SpyOutput>;
  mediaBuyer: DataResult<MediaBuyerOutput>;
  gravedigger: DataResult<GravediggerOutput>;
  strategist: DataResult<StrategistOutput>;
}

// ==================== APP STATE ====================
export type AppPhase =
  | 'IDLE'
  | 'PHASE_0_SCANNING'
  | 'PHASE_1_FRACTURING'
  | 'PHASE_2_GATE'
  | 'PHASE_3_SWARMING'
  | 'PHASE_4_STRATEGIZING'
  | 'COMPLETE'
  | 'ERROR';

export interface LogEntry {
  id: string;
  timestamp: Date;
  agent: string;
  action: string;
  status: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR';
  details?: string;
}

export interface AppState {
  phase: AppPhase;
  seedTopic: string;
  landscapeScan: LandscapeScan | null;
  identityCards: IdentityCard[];
  selectedIdentities: string[];
  results: IdentityResult[];
  logs: LogEntry[];
  error: string | null;
}

// ==================== API CONFIG ====================
export interface APIConfig {
  geminiApiKey: string;
  tavilyApiKey: string;
}

// ==================== TAVILY TYPES ====================
export interface TavilySearchResult {
  title: string;
  url: string;
  content: string;
  score: number;
}

export interface TavilyResponse {
  results: TavilySearchResult[];
  query: string;
}

// ==================== COST ESTIMATION ====================
export const COST_PER_IDENTITY = 0.15; // Approximate cost in USD per identity deep dive
export const TAVILY_COST_PER_SEARCH = 0.01;
export const GEMINI_COST_PER_1K_TOKENS = 0.00125;

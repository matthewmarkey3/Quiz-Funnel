# Market Research Supermachine V10.1 "THE UNBROKEN"

> From One Word to Validated Wealth

An autonomous, hostility-driven market research swarm that transforms a single seed word into validated, profitable sub-niches. Built with React, TypeScript, Gemini 1.5 Pro, and Tavily API.

## Features

- **Phase 0: Landscape Scan** - Broad radar sweep of your topic
- **Phase 1: Fracture** - AI-powered segmentation into 3-7 sub-identities
- **Phase 2: Gate** - Select targets with cost estimation
- **Phase 3: Swarm** - 4 parallel AI agents analyze each identity:
  - **The Counter**: Hard numbers and audience data
  - **The Spy**: Voice of customer and pain points
  - **The Media Buyer**: Pricing and commercial signals
  - **The Gravedigger**: Risks and kill criteria
- **Phase 4: Strategist** - Final verdict and revenue projections

## Tech Stack

- **Frontend**: React 18+ (Vite), TypeScript, Tailwind CSS
- **AI Engine**: Gemini 1.5 Pro
- **Search Layer**: Tavily API
- **State Management**: React Context + LocalStorage

## Prerequisites

Before deploying, you'll need:

1. **Gemini API Key**: Get yours at [Google AI Studio](https://aistudio.google.com/app/apikey)
2. **Tavily API Key**: Get yours at [Tavily](https://tavily.com/)

> **Note**: API keys are stored in your browser's LocalStorage. They are never sent to any server.

## Local Development

```bash
# Clone the repository
git clone <your-repo-url>
cd market-research-supermachine

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Building for Production

```bash
# Run the build command
npm run build

# Preview the production build
npm run preview
```

## Deploy to Vercel

### Option 1: Deploy via Vercel CLI

```bash
# Install Vercel CLI globally
npm install -g vercel

# Login to Vercel
vercel login

# Deploy (from project root)
vercel

# For production deployment
vercel --prod
```

### Option 2: Deploy via Vercel Dashboard

1. Push your code to GitHub/GitLab/Bitbucket
2. Go to [vercel.com](https://vercel.com) and sign in
3. Click "New Project"
4. Import your repository
5. Configure the project:
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`
6. Click "Deploy"

### Vercel Configuration

Create a `vercel.json` file in the project root (optional):

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "vite",
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

## Project Structure

```
src/
├── agents/           # AI Agent modules
│   ├── counter.ts    # The Counter (Auditor)
│   ├── spy.ts        # The Spy (Psychologist)
│   ├── mediaBuyer.ts # The Media Buyer (Wallet)
│   ├── gravedigger.ts# The Gravedigger (Risk Analyst)
│   └── strategist.ts # The Strategist (Synthesis)
├── components/       # React components
│   ├── Dashboard.tsx # Main UI container
│   ├── Header.tsx    # App header
│   ├── SeedInput.tsx # Topic input form
│   ├── IdentityGate.tsx # Identity selection
│   ├── ResultsView.tsx  # Results display
│   ├── TerminalLogs.tsx # Real-time logs
│   └── SettingsModal.tsx# API key settings
├── context/          # React Context for state
│   └── AppContext.tsx
├── services/         # External API services
│   ├── gemini.ts     # Gemini AI client
│   ├── tavily.ts     # Tavily Search client
│   └── orchestrator.ts# Phase orchestration
├── types.ts          # TypeScript types & Zod schemas
├── App.tsx           # Root component
└── main.tsx          # Entry point
```

## Usage

1. **Configure API Keys**: Click the Settings icon and enter your Gemini and Tavily API keys
2. **Enter Seed Topic**: Type a broad topic (e.g., "Horses", "Mushrooms", "Woodworking")
3. **Review Identities**: Select which sub-identities to deep dive
4. **Launch Swarm**: Watch the AI agents analyze each identity
5. **Review Results**: Get verdicts, revenue projections, and actionable insights

## Verdict Spectrum

- **STRONG GO**: Exceptional opportunity, clear path to profitability
- **GO**: Good opportunity with manageable risks
- **CAUTION**: Potential exists but significant concerns
- **NO-GO**: Too many red flags, not recommended
- **HARD NO**: Critical issues, avoid entirely

## Cost Estimation

Approximate costs per identity deep dive:
- ~4 Tavily searches × $0.01 = $0.04
- ~5 Gemini calls × $0.02 = $0.10
- **Total: ~$0.15-0.20 per identity**

## License

MIT

---

Built with hostility and precision. Happy hunting.

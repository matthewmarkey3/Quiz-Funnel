import { useState } from 'react';
import { LayoutGrid, Table, ExternalLink, Copy, Check, AlertTriangle, ChevronDown, ChevronUp } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { IdentityResult, Verdict } from '../types';

function VerdictBadge({ verdict }: { verdict: Verdict }) {
  const styles: Record<Verdict, string> = {
    'STRONG GO': 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50',
    'GO': 'bg-green-500/20 text-green-400 border border-green-500/50',
    'CAUTION': 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/50',
    'NO-GO': 'bg-orange-500/20 text-orange-400 border border-orange-500/50',
    'HARD NO': 'bg-red-500/20 text-red-400 border border-red-500/50',
  };

  return (
    <span className={`px-3 py-1 rounded-full text-sm font-medium ${styles[verdict]}`}>
      {verdict}
    </span>
  );
}

function RiskBadge({ risk }: { risk: 'LOW' | 'MED' | 'HIGH' | 'CRITICAL' }) {
  const styles = {
    LOW: 'bg-green-500/20 text-green-400',
    MED: 'bg-yellow-500/20 text-yellow-400',
    HIGH: 'bg-orange-500/20 text-orange-400',
    CRITICAL: 'bg-red-500/20 text-red-400',
  };

  return (
    <span className={`px-2 py-0.5 rounded text-xs font-medium ${styles[risk]}`}>
      {risk}
    </span>
  );
}

function formatCurrency(value: number): string {
  if (value >= 1000000) {
    return `$${(value / 1000000).toFixed(1)}M`;
  }
  if (value >= 1000) {
    return `$${(value / 1000).toFixed(1)}K`;
  }
  return `$${value}`;
}

function formatNumber(value: number): string {
  if (value >= 1000000) {
    return `${(value / 1000000).toFixed(1)}M`;
  }
  if (value >= 1000) {
    return `${(value / 1000).toFixed(1)}K`;
  }
  return value.toString();
}

function ResultCard({ result, expanded, onToggle }: { result: IdentityResult; expanded: boolean; onToggle: () => void }) {
  const [copied, setCopied] = useState<string | null>(null);

  const strategist = result.strategist.status === 'SUCCESS' ? result.strategist.data : null;
  const gravedigger = result.gravedigger.status === 'SUCCESS' ? result.gravedigger.data : null;
  const mediaBuyer = result.mediaBuyer.status === 'SUCCESS' ? result.mediaBuyer.data : null;
  const spy = result.spy.status === 'SUCCESS' ? result.spy.data : null;
  const counter = result.counter.status === 'SUCCESS' ? result.counter.data : null;

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="bg-lab-surface border border-lab-border rounded-xl overflow-hidden">
      {/* Card Header */}
      <div className="p-4 border-b border-lab-border">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-xl font-bold text-white">{result.identity.name}</h3>
            {strategist && (
              <p className="text-lab-accent mt-1 text-sm italic">"{strategist.hook}"</p>
            )}
          </div>
          <div className="flex items-center gap-2">
            {strategist && <VerdictBadge verdict={strategist.verdict} />}
            {gravedigger && <RiskBadge risk={gravedigger.riskLevel} />}
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-4 gap-4 mt-4">
          <div className="text-center">
            <p className="text-xs text-lab-muted uppercase">Audience</p>
            <p className="text-lg font-bold text-white">
              {strategist ? formatNumber(strategist.signalCount) : 'N/A'}
            </p>
          </div>
          <div className="text-center">
            <p className="text-xs text-lab-muted uppercase">Avg Price</p>
            <p className="text-lg font-bold text-white">
              {mediaBuyer ? `$${mediaBuyer.averageMarketPrice}` : 'N/A'}
            </p>
          </div>
          <div className="text-center">
            <p className="text-xs text-lab-muted uppercase">Rev (Cons)</p>
            <p className="text-lg font-bold text-lab-accent">
              {strategist ? formatCurrency(strategist.revenueBands.conservative) : 'N/A'}
            </p>
          </div>
          <div className="text-center">
            <p className="text-xs text-lab-muted uppercase">Rev (Opt)</p>
            <p className="text-lg font-bold text-emerald-400">
              {strategist ? formatCurrency(strategist.revenueBands.optimistic) : 'N/A'}
            </p>
          </div>
        </div>
      </div>

      {/* Kill Criteria */}
      {gravedigger && gravedigger.killCriteria.length > 0 && (
        <div className="px-4 py-3 bg-red-500/5 border-b border-lab-border">
          <div className="flex items-center gap-2 text-red-400 mb-2">
            <AlertTriangle className="w-4 h-4" />
            <span className="text-xs font-semibold uppercase">Kill Criteria</span>
          </div>
          <ul className="text-sm text-lab-text space-y-1">
            {gravedigger.killCriteria.slice(0, 2).map((criteria, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-red-400">•</span>
                <span>{criteria}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Expand/Collapse */}
      <button
        onClick={onToggle}
        className="w-full px-4 py-2 flex items-center justify-center gap-2 text-lab-muted hover:text-white hover:bg-lab-border/50 transition-colors"
      >
        {expanded ? (
          <>
            <span className="text-sm">Show Less</span>
            <ChevronUp className="w-4 h-4" />
          </>
        ) : (
          <>
            <span className="text-sm">Show More</span>
            <ChevronDown className="w-4 h-4" />
          </>
        )}
      </button>

      {/* Expanded Content */}
      {expanded && (
        <div className="border-t border-lab-border">
          {/* Golden Ticket */}
          {strategist && (
            <div className="p-4 border-b border-lab-border">
              <h4 className="text-sm font-semibold text-lab-accent mb-3">GOLDEN TICKET - Ahrefs Search Strings</h4>
              <div className="space-y-2">
                {Object.entries(strategist.goldenTicket).map(([key, value]) => (
                  <div key={key} className="flex items-center gap-2">
                    <span className="text-xs text-lab-muted uppercase w-24">{key === 'tof' ? 'TOP OF FUNNEL' : key.toUpperCase()}</span>
                    <code className="flex-1 bg-lab-bg px-3 py-1 rounded text-xs text-lab-text overflow-x-auto">
                      {value}
                    </code>
                    <button
                      onClick={() => copyToClipboard(value, key)}
                      className="p-1 hover:bg-lab-border rounded text-lab-muted hover:text-white"
                    >
                      {copied === key ? <Check className="w-4 h-4 text-lab-accent" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Hard Numbers */}
          {counter && counter.hardNumbers.length > 0 && (
            <div className="p-4 border-b border-lab-border">
              <h4 className="text-sm font-semibold text-lab-accent mb-3">HARD NUMBERS</h4>
              <div className="grid gap-2">
                {counter.hardNumbers.map((item, i) => (
                  <div key={i} className="flex items-center justify-between bg-lab-bg rounded-lg px-3 py-2">
                    <span className="text-sm text-lab-text">{item.label}</span>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-white">{item.count.toLocaleString()}</span>
                      <span className={`text-xs px-2 py-0.5 rounded ${item.confidence === 'VERIFIED' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                        {item.confidence}
                      </span>
                      <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-lab-muted hover:text-white">
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Voice of Customer */}
          {spy && spy.voiceOfCustomer.length > 0 && (
            <div className="p-4 border-b border-lab-border">
              <h4 className="text-sm font-semibold text-lab-accent mb-3">VOICE OF CUSTOMER</h4>
              <div className="space-y-3">
                {spy.voiceOfCustomer.slice(0, 5).map((item, i) => (
                  <div key={i} className="bg-lab-bg rounded-lg p-3">
                    <p className="text-sm text-lab-text italic">"{item.quote}"</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className={`text-xs px-2 py-0.5 rounded ${
                        item.painType === 'FINANCIAL' ? 'bg-yellow-500/20 text-yellow-400' :
                        item.painType === 'EMOTIONAL' ? 'bg-purple-500/20 text-purple-400' :
                        'bg-red-500/20 text-red-400'
                      }`}>
                        {item.painType}
                      </span>
                      <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-lab-muted hover:text-white flex items-center gap-1">
                        Source <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Strategist Reasoning */}
          {strategist && (
            <div className="p-4">
              <h4 className="text-sm font-semibold text-lab-accent mb-2">STRATEGIST REASONING</h4>
              <p className="text-sm text-lab-text">{strategist.reasoning}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ComparisonTable({ results }: { results: IdentityResult[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-lab-border">
            <th className="text-left py-3 px-4 text-xs font-semibold text-lab-muted uppercase">Identity</th>
            <th className="text-center py-3 px-4 text-xs font-semibold text-lab-muted uppercase">Verdict</th>
            <th className="text-center py-3 px-4 text-xs font-semibold text-lab-muted uppercase">Risk</th>
            <th className="text-right py-3 px-4 text-xs font-semibold text-lab-muted uppercase">Audience</th>
            <th className="text-right py-3 px-4 text-xs font-semibold text-lab-muted uppercase">Avg Price</th>
            <th className="text-right py-3 px-4 text-xs font-semibold text-lab-muted uppercase">Rev (Cons)</th>
            <th className="text-right py-3 px-4 text-xs font-semibold text-lab-muted uppercase">Rev (Opt)</th>
          </tr>
        </thead>
        <tbody>
          {results.map((result) => {
            const strategist = result.strategist.status === 'SUCCESS' ? result.strategist.data : null;
            const gravedigger = result.gravedigger.status === 'SUCCESS' ? result.gravedigger.data : null;
            const mediaBuyer = result.mediaBuyer.status === 'SUCCESS' ? result.mediaBuyer.data : null;

            return (
              <tr key={result.identity.id} className="border-b border-lab-border/50 hover:bg-lab-surface/50">
                <td className="py-3 px-4">
                  <span className="font-medium text-white">{result.identity.name}</span>
                </td>
                <td className="py-3 px-4 text-center">
                  {strategist ? <VerdictBadge verdict={strategist.verdict} /> : <span className="text-lab-muted">-</span>}
                </td>
                <td className="py-3 px-4 text-center">
                  {gravedigger ? <RiskBadge risk={gravedigger.riskLevel} /> : <span className="text-lab-muted">-</span>}
                </td>
                <td className="py-3 px-4 text-right font-mono text-white">
                  {strategist ? formatNumber(strategist.signalCount) : '-'}
                </td>
                <td className="py-3 px-4 text-right font-mono text-white">
                  {mediaBuyer ? `$${mediaBuyer.averageMarketPrice}` : '-'}
                </td>
                <td className="py-3 px-4 text-right font-mono text-lab-accent">
                  {strategist ? formatCurrency(strategist.revenueBands.conservative) : '-'}
                </td>
                <td className="py-3 px-4 text-right font-mono text-emerald-400">
                  {strategist ? formatCurrency(strategist.revenueBands.optimistic) : '-'}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function ResultsView() {
  const { state } = useApp();
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [expandedCards, setExpandedCards] = useState<Set<string>>(new Set());

  const toggleCard = (id: string) => {
    const newExpanded = new Set(expandedCards);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedCards(newExpanded);
  };

  // Sort results by verdict quality
  const sortedResults = [...state.results].sort((a, b) => {
    const verdictOrder = ['STRONG GO', 'GO', 'CAUTION', 'NO-GO', 'HARD NO'];
    const aVerdict = a.strategist.status === 'SUCCESS' ? a.strategist.data.verdict : 'HARD NO';
    const bVerdict = b.strategist.status === 'SUCCESS' ? b.strategist.data.verdict : 'HARD NO';
    return verdictOrder.indexOf(aVerdict) - verdictOrder.indexOf(bVerdict);
  });

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-white">Research Results</h2>
          <p className="text-lab-muted">
            {state.results.length} identities analyzed for "{state.seedTopic}"
          </p>
        </div>

        {/* View Toggle */}
        <div className="flex items-center gap-1 bg-lab-surface rounded-lg p-1 border border-lab-border">
          <button
            onClick={() => setViewMode('cards')}
            className={`p-2 rounded ${viewMode === 'cards' ? 'bg-lab-accent text-black' : 'text-lab-muted hover:text-white'}`}
          >
            <LayoutGrid className="w-5 h-5" />
          </button>
          <button
            onClick={() => setViewMode('table')}
            className={`p-2 rounded ${viewMode === 'table' ? 'bg-lab-accent text-black' : 'text-lab-muted hover:text-white'}`}
          >
            <Table className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Results */}
      {viewMode === 'cards' ? (
        <div className="grid gap-4">
          {sortedResults.map((result) => (
            <ResultCard
              key={result.identity.id}
              result={result}
              expanded={expandedCards.has(result.identity.id)}
              onToggle={() => toggleCard(result.identity.id)}
            />
          ))}
        </div>
      ) : (
        <div className="bg-lab-surface border border-lab-border rounded-xl overflow-hidden">
          <ComparisonTable results={sortedResults} />
        </div>
      )}
    </div>
  );
}

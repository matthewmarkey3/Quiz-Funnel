import { Users, DollarSign, CheckCircle2, Circle, ArrowRight, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { estimateCost } from '../services/orchestrator';

export function IdentityGate() {
  const { state, dispatch, proceedToSwarm } = useApp();
  const [isLoading, setIsLoading] = useState(false);
  const [expandedCard, setExpandedCard] = useState<string | null>(null);

  const estimatedCost = estimateCost(state.selectedIdentities.length);

  const handleToggle = (id: string) => {
    dispatch({ type: 'TOGGLE_IDENTITY_SELECTION', id });
  };

  const handleSelectAll = () => {
    dispatch({ type: 'SELECT_ALL_IDENTITIES' });
  };

  const handleDeselectAll = () => {
    dispatch({ type: 'DESELECT_ALL_IDENTITIES' });
  };

  const handleProceed = async () => {
    setIsLoading(true);
    await proceedToSwarm();
    setIsLoading(false);
  };

  const toggleExpand = (id: string) => {
    setExpandedCard(expandedCard === id ? null : id);
  };

  const isSwarming = state.phase === 'PHASE_3_SWARMING' || state.phase === 'PHASE_4_STRATEGIZING';

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-white mb-2">Select Target Identities</h2>
        <p className="text-lab-muted">
          Choose which segments to deep dive. Each identity will be analyzed by 4 specialized agents.
        </p>
      </div>

      {/* Landscape Summary */}
      {state.landscapeScan && (
        <div className="bg-lab-surface border border-lab-border rounded-xl p-4 mb-6">
          <h3 className="text-sm font-semibold text-lab-accent mb-2">LANDSCAPE SUMMARY</h3>
          <p className="text-lab-text text-sm">{state.landscapeScan.summary}</p>
        </div>
      )}

      {/* Selection Controls */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-4">
          <button
            onClick={handleSelectAll}
            className="text-sm text-lab-accent hover:underline"
            disabled={isSwarming}
          >
            Select All
          </button>
          <button
            onClick={handleDeselectAll}
            className="text-sm text-lab-muted hover:text-white"
            disabled={isSwarming}
          >
            Deselect All
          </button>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <Users className="w-4 h-4 text-lab-muted" />
          <span className="text-lab-text">
            {state.selectedIdentities.length} of {state.identityCards.length} selected
          </span>
        </div>
      </div>

      {/* Identity Cards */}
      <div className="space-y-3 mb-6">
        {state.identityCards.map((card) => {
          const isSelected = state.selectedIdentities.includes(card.id);
          const isExpanded = expandedCard === card.id;

          return (
            <div
              key={card.id}
              className={`border rounded-xl transition-all ${
                isSelected
                  ? 'border-lab-accent bg-lab-accent/5'
                  : 'border-lab-border bg-lab-surface hover:border-lab-muted'
              }`}
            >
              <div
                className="p-4 flex items-start gap-4 cursor-pointer"
                onClick={() => handleToggle(card.id)}
              >
                <button
                  className={`mt-1 flex-shrink-0 ${isSelected ? 'text-lab-accent' : 'text-lab-muted'}`}
                  disabled={isSwarming}
                >
                  {isSelected ? (
                    <CheckCircle2 className="w-6 h-6" />
                  ) : (
                    <Circle className="w-6 h-6" />
                  )}
                </button>

                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-semibold text-white">{card.name}</h3>
                  <p className="text-sm text-lab-muted mt-1 line-clamp-2">{card.rationale}</p>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleExpand(card.id);
                  }}
                  className="p-2 hover:bg-lab-border rounded-lg text-lab-muted hover:text-white"
                >
                  {isExpanded ? (
                    <ChevronUp className="w-5 h-5" />
                  ) : (
                    <ChevronDown className="w-5 h-5" />
                  )}
                </button>
              </div>

              {/* Expanded content */}
              {isExpanded && (
                <div className="px-4 pb-4 pt-0 border-t border-lab-border/50">
                  <div className="mt-4">
                    <h4 className="text-xs font-semibold text-lab-muted uppercase mb-2">
                      Search Query Vector
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {card.searchQueryVector.map((query, i) => (
                        <span
                          key={i}
                          className="px-3 py-1 rounded-full bg-lab-border text-lab-text text-xs"
                        >
                          {query}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Cost Estimator & Launch */}
      <div className="bg-lab-surface border border-lab-border rounded-xl p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-lab-warning" />
              <span className="text-lab-muted">Estimated Cost:</span>
              <span className="text-white font-semibold">
                ~${estimatedCost.toFixed(2)}
              </span>
            </div>
            <span className="text-xs text-lab-muted">
              ({state.selectedIdentities.length} identities × 4 agents)
            </span>
          </div>

          <button
            onClick={handleProceed}
            disabled={state.selectedIdentities.length === 0 || isLoading || isSwarming}
            className="px-6 py-3 rounded-lg bg-lab-accent text-black font-semibold hover:bg-lab-accent/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {isLoading || isSwarming ? (
              <>
                <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                <span>Swarming...</span>
              </>
            ) : (
              <>
                <span>Launch Swarm</span>
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

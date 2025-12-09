import { useState } from 'react';
import { Search, Sparkles, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function SeedInput() {
  const { startResearch, isConfigured, state } = useApp();
  const [topic, setTopic] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const suggestions = [
    'Horses',
    'Mushrooms',
    'Woodworking',
    'Sourdough',
    'Beekeeping',
    'Vintage Cars',
    'Aquariums',
    'Drone Racing',
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim() || !isConfigured || isLoading) return;

    setIsLoading(true);
    await startResearch(topic.trim());
    setIsLoading(false);
  };

  const handleSuggestion = (suggestion: string) => {
    setTopic(suggestion);
  };

  const isSearching = state.phase === 'PHASE_0_SCANNING' || state.phase === 'PHASE_1_FRACTURING';

  return (
    <div className="max-w-2xl mx-auto">
      {/* Hero */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-lab-accent/10 border border-lab-accent/30 text-lab-accent text-sm mb-4">
          <Sparkles className="w-4 h-4" />
          <span>God Mode Discovery</span>
        </div>
        <h2 className="text-4xl font-bold text-white mb-4">
          Enter Your Seed Word
        </h2>
        <p className="text-lab-muted text-lg">
          One word. Infinite niches. Let the machine find your gold.
        </p>
      </div>

      {/* Search Form */}
      <form onSubmit={handleSubmit} className="mb-6">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-lab-muted" />
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Enter a topic (e.g., Horses, Mushrooms, Woodworking...)"
            className="w-full bg-lab-surface border-2 border-lab-border rounded-xl pl-14 pr-32 py-5 text-xl text-white placeholder-lab-muted focus:outline-none focus:border-lab-accent transition-colors"
            disabled={!isConfigured || isLoading || isSearching}
          />
          <button
            type="submit"
            disabled={!topic.trim() || !isConfigured || isLoading || isSearching}
            className="absolute right-2 top-1/2 -translate-y-1/2 px-6 py-3 rounded-lg bg-lab-accent text-black font-semibold hover:bg-lab-accent/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {isLoading || isSearching ? (
              <>
                <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                <span>Scanning...</span>
              </>
            ) : (
              <>
                <span>Launch</span>
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </div>
      </form>

      {/* Not configured warning */}
      {!isConfigured && (
        <div className="bg-lab-warning/10 border border-lab-warning/30 rounded-lg p-4 mb-6 text-center">
          <p className="text-lab-warning">
            Please configure your API keys in Settings before starting.
          </p>
        </div>
      )}

      {/* Suggestions */}
      <div className="text-center">
        <p className="text-sm text-lab-muted mb-3">Try one of these:</p>
        <div className="flex flex-wrap justify-center gap-2">
          {suggestions.map((suggestion) => (
            <button
              key={suggestion}
              onClick={() => handleSuggestion(suggestion)}
              disabled={!isConfigured || isLoading || isSearching}
              className="px-4 py-2 rounded-full border border-lab-border text-lab-text hover:border-lab-accent hover:text-lab-accent transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {suggestion}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

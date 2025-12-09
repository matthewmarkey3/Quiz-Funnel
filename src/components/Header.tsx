import { Settings, Zap, RotateCcw } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface HeaderProps {
  onOpenSettings: () => void;
}

export function Header({ onOpenSettings }: HeaderProps) {
  const { state, reset, isConfigured } = useApp();

  return (
    <header className="border-b border-lab-border bg-lab-surface/50 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-lab-accent to-emerald-600 flex items-center justify-center">
            <Zap className="w-6 h-6 text-black" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Market Research Supermachine</h1>
            <p className="text-xs text-lab-muted">From One Word to Validated Wealth</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* Status indicator */}
          <div className="flex items-center gap-2 text-sm">
            <div className={`w-2 h-2 rounded-full ${isConfigured ? 'bg-lab-accent' : 'bg-lab-danger'}`} />
            <span className="text-lab-muted">
              {isConfigured ? 'API Connected' : 'API Not Configured'}
            </span>
          </div>

          {/* Phase indicator */}
          {state.phase !== 'IDLE' && (
            <div className="px-3 py-1 rounded-full bg-lab-accent/10 border border-lab-accent/30 text-lab-accent text-sm">
              {state.phase.replace(/_/g, ' ')}
            </div>
          )}

          {/* Reset button */}
          {state.phase !== 'IDLE' && (
            <button
              onClick={reset}
              className="p-2 hover:bg-lab-border rounded-lg transition-colors text-lab-muted hover:text-white"
              title="Start Over"
            >
              <RotateCcw className="w-5 h-5" />
            </button>
          )}

          {/* Settings button */}
          <button
            onClick={onOpenSettings}
            className="p-2 hover:bg-lab-border rounded-lg transition-colors text-lab-muted hover:text-white"
            title="Settings"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
}

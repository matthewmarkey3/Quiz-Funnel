import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Header } from './Header';
import { SettingsModal } from './SettingsModal';
import { SeedInput } from './SeedInput';
import { IdentityGate } from './IdentityGate';
import { ResultsView } from './ResultsView';
import { TerminalLogs } from './TerminalLogs';

function LoadingState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20">
      <div className="relative">
        <div className="w-20 h-20 border-4 border-lab-border rounded-full" />
        <div className="absolute inset-0 w-20 h-20 border-4 border-lab-accent rounded-full border-t-transparent animate-spin" />
      </div>
      <p className="mt-6 text-lg text-white">{message}</p>
      <p className="text-sm text-lab-muted mt-2">This may take a minute...</p>
    </div>
  );
}

function ErrorState({ error }: { error: string }) {
  const { reset } = useApp();

  return (
    <div className="max-w-xl mx-auto text-center py-20">
      <div className="w-16 h-16 rounded-full bg-lab-danger/20 flex items-center justify-center mx-auto mb-4">
        <span className="text-3xl">!</span>
      </div>
      <h2 className="text-2xl font-bold text-white mb-2">Something went wrong</h2>
      <p className="text-lab-muted mb-6">{error}</p>
      <button
        onClick={reset}
        className="px-6 py-3 rounded-lg bg-lab-accent text-black font-semibold hover:bg-lab-accent/90 transition-colors"
      >
        Start Over
      </button>
    </div>
  );
}

export function Dashboard() {
  const { state } = useApp();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const renderContent = () => {
    switch (state.phase) {
      case 'IDLE':
        return <SeedInput />;

      case 'PHASE_0_SCANNING':
        return <LoadingState message="Scanning the landscape..." />;

      case 'PHASE_1_FRACTURING':
        return <LoadingState message="Fracturing into sub-identities..." />;

      case 'PHASE_2_GATE':
        return <IdentityGate />;

      case 'PHASE_3_SWARMING':
        return <LoadingState message="Swarm agents analyzing..." />;

      case 'PHASE_4_STRATEGIZING':
        return <LoadingState message="Strategist synthesizing results..." />;

      case 'COMPLETE':
        return <ResultsView />;

      case 'ERROR':
        return <ErrorState error={state.error || 'An unknown error occurred'} />;

      default:
        return <SeedInput />;
    }
  };

  return (
    <div className="min-h-screen bg-lab-bg">
      <Header onOpenSettings={() => setIsSettingsOpen(true)} />

      <main className="max-w-7xl mx-auto px-4 py-8 pb-64">
        {renderContent()}
      </main>

      <TerminalLogs />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
    </div>
  );
}

import { useState, useEffect, useRef } from 'react';
import { Terminal, ChevronDown, ChevronUp, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function TerminalLogs() {
  const { state, dispatch } = useApp();
  const [isExpanded, setIsExpanded] = useState(true);
  const [isMinimized, setIsMinimized] = useState(false);
  const logsEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new logs appear
  useEffect(() => {
    if (isExpanded && logsEndRef.current) {
      logsEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [state.logs, isExpanded]);

  const clearLogs = () => {
    dispatch({ type: 'CLEAR_LOGS' });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'SUCCESS':
        return 'text-lab-accent';
      case 'WARNING':
        return 'text-lab-warning';
      case 'ERROR':
        return 'text-lab-danger';
      default:
        return 'text-lab-muted';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'SUCCESS':
        return '[OK]';
      case 'WARNING':
        return '[!!]';
      case 'ERROR':
        return '[XX]';
      default:
        return '[..]';
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  if (state.logs.length === 0) {
    return null;
  }

  if (isMinimized) {
    return (
      <div className="fixed bottom-4 right-4 z-40">
        <button
          onClick={() => setIsMinimized(false)}
          className="flex items-center gap-2 px-4 py-2 bg-lab-surface border border-lab-border rounded-lg shadow-lg hover:border-lab-accent transition-colors"
        >
          <Terminal className="w-4 h-4 text-lab-accent" />
          <span className="text-sm text-white">Logs ({state.logs.length})</span>
          <div className="w-2 h-2 rounded-full bg-lab-accent animate-pulse" />
        </button>
      </div>
    );
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-lab-bg border-t border-lab-border shadow-2xl">
      {/* Terminal Header */}
      <div className="flex items-center justify-between px-4 py-2 bg-lab-surface border-b border-lab-border">
        <div className="flex items-center gap-3">
          <Terminal className="w-4 h-4 text-lab-accent" />
          <span className="text-sm font-medium text-white">Agent Activity Log</span>
          <span className="text-xs text-lab-muted">({state.logs.length} entries)</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={clearLogs}
            className="p-1.5 hover:bg-lab-border rounded text-lab-muted hover:text-white transition-colors"
            title="Clear logs"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1.5 hover:bg-lab-border rounded text-lab-muted hover:text-white transition-colors"
            title={isExpanded ? 'Collapse' : 'Expand'}
          >
            {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>
          <button
            onClick={() => setIsMinimized(true)}
            className="p-1.5 hover:bg-lab-border rounded text-lab-muted hover:text-white transition-colors text-xs"
            title="Minimize"
          >
            _
          </button>
        </div>
      </div>

      {/* Terminal Content */}
      {isExpanded && (
        <div className="h-48 overflow-y-auto p-3 font-mono text-xs">
          {state.logs.map((log) => (
            <div key={log.id} className="flex gap-3 py-0.5 hover:bg-lab-surface/50">
              <span className="text-lab-muted shrink-0">{formatTime(log.timestamp)}</span>
              <span className={`shrink-0 ${getStatusColor(log.status)}`}>
                {getStatusIcon(log.status)}
              </span>
              <span className="text-lab-accent shrink-0">[{log.agent}]</span>
              <span className="text-lab-text">{log.action}</span>
              {log.details && (
                <span className="text-lab-muted truncate">— {log.details}</span>
              )}
            </div>
          ))}
          <div ref={logsEndRef} />
        </div>
      )}
    </div>
  );
}

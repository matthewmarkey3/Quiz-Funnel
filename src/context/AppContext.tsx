import React, { createContext, useContext, useReducer, useEffect, type ReactNode } from 'react';
import type {
  AppState,
  AppPhase,
  IdentityCard,
  IdentityResult,
  LandscapeScan,
  LogEntry,
  APIConfig,
} from '../types';
import { initializeGemini, isGeminiInitialized } from '../services/gemini';
import { initializeTavily, isTavilyInitialized } from '../services/tavily';
import { runPhase0, runPhase1, runPhase3, createLogEntry } from '../services/orchestrator';

// Initial state
const initialState: AppState = {
  phase: 'IDLE',
  seedTopic: '',
  landscapeScan: null,
  identityCards: [],
  selectedIdentities: [],
  results: [],
  logs: [],
  error: null,
};

// Action types
type AppAction =
  | { type: 'SET_PHASE'; phase: AppPhase }
  | { type: 'SET_SEED_TOPIC'; topic: string }
  | { type: 'SET_LANDSCAPE_SCAN'; scan: LandscapeScan }
  | { type: 'SET_IDENTITY_CARDS'; cards: IdentityCard[] }
  | { type: 'TOGGLE_IDENTITY_SELECTION'; id: string }
  | { type: 'SELECT_ALL_IDENTITIES' }
  | { type: 'DESELECT_ALL_IDENTITIES' }
  | { type: 'SET_RESULTS'; results: IdentityResult[] }
  | { type: 'ADD_LOG'; entry: LogEntry }
  | { type: 'CLEAR_LOGS' }
  | { type: 'SET_ERROR'; error: string | null }
  | { type: 'RESET' };

// Reducer
function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_PHASE':
      return { ...state, phase: action.phase };
    case 'SET_SEED_TOPIC':
      return { ...state, seedTopic: action.topic };
    case 'SET_LANDSCAPE_SCAN':
      return { ...state, landscapeScan: action.scan };
    case 'SET_IDENTITY_CARDS':
      return { ...state, identityCards: action.cards };
    case 'TOGGLE_IDENTITY_SELECTION':
      return {
        ...state,
        selectedIdentities: state.selectedIdentities.includes(action.id)
          ? state.selectedIdentities.filter(id => id !== action.id)
          : [...state.selectedIdentities, action.id],
      };
    case 'SELECT_ALL_IDENTITIES':
      return {
        ...state,
        selectedIdentities: state.identityCards.map(c => c.id),
      };
    case 'DESELECT_ALL_IDENTITIES':
      return { ...state, selectedIdentities: [] };
    case 'SET_RESULTS':
      return { ...state, results: action.results };
    case 'ADD_LOG':
      return { ...state, logs: [...state.logs, action.entry] };
    case 'CLEAR_LOGS':
      return { ...state, logs: [] };
    case 'SET_ERROR':
      return { ...state, error: action.error };
    case 'RESET':
      return { ...initialState, logs: state.logs };
    default:
      return state;
  }
}

// Context types
interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  apiConfig: APIConfig | null;
  setApiConfig: (config: APIConfig) => void;
  isConfigured: boolean;
  startResearch: (topic: string) => Promise<void>;
  proceedToSwarm: () => Promise<void>;
  reset: () => void;
}

// Create context
const AppContext = createContext<AppContextType | undefined>(undefined);

// Provider component
export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const [apiConfig, setApiConfigState] = React.useState<APIConfig | null>(null);

  // Load API config from localStorage on mount
  useEffect(() => {
    const savedConfig = localStorage.getItem('marketResearchConfig');
    if (savedConfig) {
      try {
        const config = JSON.parse(savedConfig) as APIConfig;
        setApiConfigState(config);
        initializeGemini(config.geminiApiKey);
        initializeTavily(config.tavilyApiKey);
      } catch (e) {
        console.error('Failed to load config:', e);
      }
    }
  }, []);

  // Save API config to localStorage
  const setApiConfig = (config: APIConfig) => {
    localStorage.setItem('marketResearchConfig', JSON.stringify(config));
    setApiConfigState(config);
    initializeGemini(config.geminiApiKey);
    initializeTavily(config.tavilyApiKey);
  };

  const isConfigured = isGeminiInitialized() && isTavilyInitialized();

  // Add log helper
  const addLog = (entry: LogEntry) => {
    dispatch({ type: 'ADD_LOG', entry });
  };

  // Start research (Phase 0 + Phase 1)
  const startResearch = async (topic: string) => {
    if (!isConfigured) {
      dispatch({ type: 'SET_ERROR', error: 'Please configure your API keys first' });
      return;
    }

    dispatch({ type: 'CLEAR_LOGS' });
    dispatch({ type: 'SET_SEED_TOPIC', topic });
    dispatch({ type: 'SET_ERROR', error: null });

    try {
      // Phase 0: Landscape Scan
      dispatch({ type: 'SET_PHASE', phase: 'PHASE_0_SCANNING' });
      addLog(createLogEntry('System', `Starting research for: "${topic}"`, 'INFO'));

      const landscapeResult = await runPhase0(topic, addLog);

      if (landscapeResult.status !== 'SUCCESS') {
        throw new Error(landscapeResult.message);
      }

      dispatch({ type: 'SET_LANDSCAPE_SCAN', scan: landscapeResult.data });

      // Phase 1: Fracture
      dispatch({ type: 'SET_PHASE', phase: 'PHASE_1_FRACTURING' });

      const fractureResult = await runPhase1(topic, landscapeResult.data, addLog);

      if (fractureResult.status !== 'SUCCESS') {
        throw new Error(fractureResult.message);
      }

      dispatch({ type: 'SET_IDENTITY_CARDS', cards: fractureResult.data.identities });

      // Move to Phase 2: Gate
      dispatch({ type: 'SET_PHASE', phase: 'PHASE_2_GATE' });
      addLog(createLogEntry('System', 'Ready for identity selection', 'SUCCESS'));

    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      dispatch({ type: 'SET_ERROR', error: message });
      dispatch({ type: 'SET_PHASE', phase: 'ERROR' });
      addLog(createLogEntry('System', `Error: ${message}`, 'ERROR'));
    }
  };

  // Proceed to swarm (Phase 3 + Phase 4)
  const proceedToSwarm = async () => {
    if (state.selectedIdentities.length === 0) {
      dispatch({ type: 'SET_ERROR', error: 'Please select at least one identity' });
      return;
    }

    dispatch({ type: 'SET_ERROR', error: null });

    try {
      dispatch({ type: 'SET_PHASE', phase: 'PHASE_3_SWARMING' });
      addLog(createLogEntry('System', 'Launching swarm analysis...', 'INFO'));

      const selectedCards = state.identityCards.filter(
        card => state.selectedIdentities.includes(card.id)
      );

      const results = await runPhase3(selectedCards, addLog);

      dispatch({ type: 'SET_RESULTS', results });
      dispatch({ type: 'SET_PHASE', phase: 'COMPLETE' });
      addLog(createLogEntry('System', 'Research complete!', 'SUCCESS'));

    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      dispatch({ type: 'SET_ERROR', error: message });
      dispatch({ type: 'SET_PHASE', phase: 'ERROR' });
      addLog(createLogEntry('System', `Error: ${message}`, 'ERROR'));
    }
  };

  // Reset
  const reset = () => {
    dispatch({ type: 'RESET' });
  };

  return (
    <AppContext.Provider
      value={{
        state,
        dispatch,
        apiConfig,
        setApiConfig,
        isConfigured,
        startResearch,
        proceedToSwarm,
        reset,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

// Hook to use the context
export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}

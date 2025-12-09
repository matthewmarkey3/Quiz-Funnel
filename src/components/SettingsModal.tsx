import { useState, useEffect } from 'react';
import { X, Key, Eye, EyeOff, ExternalLink } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const { apiConfig, setApiConfig } = useApp();
  const [geminiKey, setGeminiKey] = useState('');
  const [tavilyKey, setTavilyKey] = useState('');
  const [showGemini, setShowGemini] = useState(false);
  const [showTavily, setShowTavily] = useState(false);

  useEffect(() => {
    if (apiConfig) {
      setGeminiKey(apiConfig.geminiApiKey);
      setTavilyKey(apiConfig.tavilyApiKey);
    }
  }, [apiConfig, isOpen]);

  const handleSave = () => {
    if (geminiKey && tavilyKey) {
      setApiConfig({
        geminiApiKey: geminiKey,
        tavilyApiKey: tavilyKey,
      });
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-lab-surface border border-lab-border rounded-xl w-full max-w-lg shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-lab-border">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-lab-accent/20 flex items-center justify-center">
              <Key className="w-4 h-4 text-lab-accent" />
            </div>
            <h2 className="text-lg font-semibold text-white">API Configuration</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-lab-border rounded-lg transition-colors text-lab-muted hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 space-y-6">
          {/* Info */}
          <div className="bg-lab-accent/10 border border-lab-accent/30 rounded-lg p-3 text-sm text-lab-accent">
            <p>Your API keys are stored locally in your browser. They are never sent to any server.</p>
          </div>

          {/* Gemini API Key */}
          <div className="space-y-2">
            <label className="flex items-center justify-between text-sm font-medium text-lab-text">
              <span>Gemini API Key</span>
              <a
                href="https://aistudio.google.com/app/apikey"
                target="_blank"
                rel="noopener noreferrer"
                className="text-lab-accent hover:underline flex items-center gap-1 text-xs"
              >
                Get key <ExternalLink className="w-3 h-3" />
              </a>
            </label>
            <div className="relative">
              <input
                type={showGemini ? 'text' : 'password'}
                value={geminiKey}
                onChange={(e) => setGeminiKey(e.target.value)}
                placeholder="AIza..."
                className="w-full bg-lab-bg border border-lab-border rounded-lg px-4 py-3 text-white placeholder-lab-muted focus:outline-none focus:border-lab-accent transition-colors pr-12"
              />
              <button
                type="button"
                onClick={() => setShowGemini(!showGemini)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-lab-muted hover:text-white"
              >
                {showGemini ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Tavily API Key */}
          <div className="space-y-2">
            <label className="flex items-center justify-between text-sm font-medium text-lab-text">
              <span>Tavily API Key</span>
              <a
                href="https://tavily.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-lab-accent hover:underline flex items-center gap-1 text-xs"
              >
                Get key <ExternalLink className="w-3 h-3" />
              </a>
            </label>
            <div className="relative">
              <input
                type={showTavily ? 'text' : 'password'}
                value={tavilyKey}
                onChange={(e) => setTavilyKey(e.target.value)}
                placeholder="tvly-..."
                className="w-full bg-lab-bg border border-lab-border rounded-lg px-4 py-3 text-white placeholder-lab-muted focus:outline-none focus:border-lab-accent transition-colors pr-12"
              />
              <button
                type="button"
                onClick={() => setShowTavily(!showTavily)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-lab-muted hover:text-white"
              >
                {showTavily ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-lab-border flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-lab-border text-lab-muted hover:text-white hover:border-lab-muted transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!geminiKey || !tavilyKey}
            className="px-4 py-2 rounded-lg bg-lab-accent text-black font-medium hover:bg-lab-accent/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Save Configuration
          </button>
        </div>
      </div>
    </div>
  );
}

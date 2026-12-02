import React, { useState } from "react";
import { KeyRound, X, RefreshCw, Check, Sparkles } from "lucide-react";
import { detectAIProvider, fetchLiveModelsForKey } from "@/utils/universalAI";

interface AIKeysModalProps {
  isOpen: boolean;
  onClose: () => void;
  onKeysUpdated: () => void;
}

export function AIKeysModal({ isOpen, onClose, onKeysUpdated }: AIKeysModalProps) {
  const [inputVal, setInputVal] = useState(() => {
    try {
      return localStorage.getItem("gemini_user_api_key") || "";
    } catch {
      return "";
    }
  });
  const [customBaseUrl, setCustomBaseUrl] = useState("");
  const [liveModels, setLiveModels] = useState<{ id: string; name: string }[]>([]);
  const [selectedModel, setSelectedModel] = useState(() => {
    try {
      return localStorage.getItem("gemini_user_model") || "";
    } catch {
      return "";
    }
  });
  const [syncing, setSyncing] = useState(false);

  if (!isOpen) return null;

  const detected = inputVal.trim() ? detectAIProvider(inputVal, customBaseUrl) : null;

  async function handleSync() {
    const key = inputVal.trim();
    if (!key) return;
    setSyncing(true);
    try {
      const models = await fetchLiveModelsForKey(key, customBaseUrl);
      setLiveModels(models);
      if (models.length > 0 && !selectedModel) {
        setSelectedModel(models[0].id);
      }
    } catch {
      // ignore
    } finally {
      setSyncing(false);
    }
  }

  function handleSave() {
    const key = inputVal.trim();
    if (!key) return;
    localStorage.setItem("gemini_user_api_key", key);
    if (selectedModel) {
      localStorage.setItem("gemini_user_model", selectedModel);
    }
    onKeysUpdated();
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg rounded-2xl border border-emerald-500/30 bg-card shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-border px-5 py-4 bg-muted/30">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <KeyRound className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-foreground">Universal AI Key</h2>
              <p className="text-xs text-muted-foreground">Paste any AI API key — auto-detects provider &amp; models</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 rounded-full border border-border bg-background hover:bg-muted grid place-items-center text-muted-foreground hover:text-foreground transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-foreground">API Key</label>
              {detected && (
                <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  Detected: {detected.name}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <input
                type="password"
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                placeholder="Paste any API key (AIza..., gsk_..., sk-...)"
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-border bg-background text-sm text-foreground focus:outline-none focus:border-emerald-400 font-mono"
              />
              <button
                type="button"
                onClick={handleSync}
                disabled={syncing || !inputVal.trim()}
                title="Sync live available models"
                className="h-10 w-10 shrink-0 rounded-xl border border-border bg-background hover:bg-muted grid place-items-center text-muted-foreground hover:text-emerald-400 transition disabled:opacity-40"
              >
                <RefreshCw className={`h-4 w-4 ${syncing ? "animate-spin text-emerald-400" : ""}`} />
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-medium text-muted-foreground">
              Custom Base URL (Optional — for local/new AI)
            </label>
            <input
              type="text"
              value={customBaseUrl}
              onChange={(e) => setCustomBaseUrl(e.target.value)}
              placeholder="e.g., http://localhost:11434/v1"
              className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground focus:outline-none focus:border-emerald-400 font-mono"
            />
          </div>

          {liveModels.length > 0 && (
            <div className="p-3 rounded-xl border border-border bg-muted/20 space-y-2">
              <span className="font-mono text-[10px] text-muted-foreground uppercase tracking-wider block">
                Available Models:
              </span>
              <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto">
                {liveModels.map((m) => {
                  const isSelected = selectedModel === m.id;
                  return (
                    <button
                      type="button"
                      key={m.id}
                      onClick={() => setSelectedModel(m.id)}
                      className={`text-[11px] font-mono px-2.5 py-1 rounded-md border transition inline-flex items-center gap-1 ${
                        isSelected
                          ? "bg-emerald-500/20 border-emerald-400/60 text-emerald-300 font-semibold"
                          : "bg-background border-border text-foreground/80 hover:border-emerald-400/40"
                      }`}
                    >
                      {m.name} {isSelected && <Check className="h-3 w-3" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-border text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              Close
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={!inputVal.trim()}
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-semibold inline-flex items-center gap-1.5 transition disabled:opacity-40"
            >
              <Sparkles className="h-3.5 w-3.5" /> Save Key &amp; Model
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useState } from "react";
import { Wand2, X, Sparkles, Loader2, KeyRound, Copy, Check } from "lucide-react";
import { callUniversalAI } from "@/utils/universalAI";

interface PromptPlaygroundModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenKeySettings: () => void;
}

export function PromptPlaygroundModal({
  isOpen,
  onClose,
  onOpenKeySettings,
}: PromptPlaygroundModalProps) {
  const [rawPrompt, setRawPrompt] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const apiKey = (() => {
    try {
      return localStorage.getItem("gemini_user_api_key") || "";
    } catch {
      return "";
    }
  })();

  async function handleEnhance() {
    if (!apiKey || !rawPrompt.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await callUniversalAI(
        `You are an expert Prompt Engineer. Analyze this user prompt: "${rawPrompt.trim()}"\n1. Give a Prompt Quality Score (X/10).\n2. List 2 quick improvements.\n3. Provide an enhanced, production-ready Pro Prompt version.`,
        apiKey
      );
      setResult(res.trim());
    } catch (err: any) {
      setError(err?.message || "Failed to analyze prompt.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-xl rounded-2xl border border-emerald-500/30 bg-card shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
        <div className="flex items-center justify-between border-b border-border px-5 py-4 bg-muted/30">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Wand2 className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-foreground">AI Prompt Studio</h2>
              <p className="text-xs text-muted-foreground">Score &amp; upgrade your prompts with live AI</p>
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

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {!apiKey ? (
            <div className="rounded-xl border border-amber-500/30 bg-amber-950/20 p-4 text-center space-y-3">
              <KeyRound className="h-6 w-6 text-amber-400 mx-auto" />
              <p className="text-xs text-amber-200">
                Add your AI API key in Settings to use the Prompt Studio.
              </p>
              <button
                onClick={() => {
                  onClose();
                  onOpenKeySettings();
                }}
                className="px-4 py-1.5 rounded-lg bg-amber-500 text-slate-950 text-xs font-semibold hover:bg-amber-400 transition"
              >
                Configure API Key
              </button>
            </div>
          ) : (
            <>
              <textarea
                value={rawPrompt}
                onChange={(e) => setRawPrompt(e.target.value)}
                rows={4}
                placeholder="Paste or write your prompt here to score and enhance it..."
                className="w-full rounded-xl border border-border bg-background p-3 text-xs text-foreground focus:outline-none focus:border-emerald-400"
              />
              <div className="flex justify-end">
                <button
                  onClick={handleEnhance}
                  disabled={loading || !rawPrompt.trim()}
                  className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-semibold inline-flex items-center gap-1.5 transition disabled:opacity-40"
                >
                  {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                  Score &amp; Enhance Prompt
                </button>
              </div>

              {error && (
                <div className="rounded-xl border border-red-500/30 bg-red-950/30 p-3 text-xs text-red-300">
                  {error}
                </div>
              )}

              {result && (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-4 space-y-2">
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(result);
                        setCopied(true);
                        setTimeout(() => setCopied(false), 2000);
                      }}
                      className="text-[11px] text-emerald-400 hover:underline inline-flex items-center gap-1"
                    >
                      {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                      {copied ? "Copied" : "Copy"}
                    </button>
                  </div>
                  <div className="text-xs leading-relaxed text-emerald-100 whitespace-pre-line">
                    {result}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}


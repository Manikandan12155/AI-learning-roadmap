import { useEffect, useState } from "react";
import { Mic, X, Sparkles, Send, Loader2, KeyRound } from "lucide-react";

interface AIMockInterviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenKeySettings: () => void;
  levels: { short: string }[];
  initialTopic?: string | null;
}

export function AIMockInterviewModal({
  isOpen,
  onClose,
  onOpenKeySettings,
  levels,
  initialTopic,
}: AIMockInterviewModalProps) {
  const [selectedLevel, setSelectedLevel] = useState(initialTopic || levels[0]?.short || "Foundation");
  const [question, setQuestion] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      const target = initialTopic || levels[0]?.short || "Foundation";
      setSelectedLevel(target);
      setQuestion(null);
      setFeedback(null);
      setAnswer("");
      if (apiKey) {
        handleStartQuestion(target);
      }
    }
  }, [isOpen, initialTopic]);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const apiKey = (() => {
    try {
      return localStorage.getItem("gemini_user_api_key") || "";
    } catch {
      return "";
    }
  })();

  async function callGemini(prompt: string): Promise<string> {
    const model = localStorage.getItem("gemini_user_model") || "gemini-3.8-flash";
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      }
    );
    if (!res.ok) throw new Error("Gemini API request failed. Check your API key.");
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error("Empty response from AI.");
    return text;
  }

  async function handleStartQuestion(topicOverride?: string) {
    if (!apiKey) return;
    const topic = topicOverride || selectedLevel;
    setLoading(true);
    setError(null);
    setFeedback(null);
    setAnswer("");
    try {
      const q = await callGemini(
        `You are a senior AI/ML technical interviewer. Ask ONE fresh, concise, practical interview question for: "${topic}". Only output the question.`
      );
      setQuestion(q.trim());
    } catch (err: any) {
      setError(err?.message || "Failed to generate question.");
    } finally {
      setLoading(false);
    }
  }

  async function handleEvaluateAnswer() {
    if (!apiKey || !question || !answer.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const fb = await callGemini(
        `Interview Question: "${question}"\nCandidate Answer: "${answer}"\nEvaluate the answer concisely: give a Score (X/10), 1 strength, and 1 improvement tip.`
      );
      setFeedback(fb.trim());
    } catch (err: any) {
      setError(err?.message || "Failed to evaluate answer.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-xl rounded-2xl border border-purple-500/30 bg-card shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
        <div className="flex items-center justify-between border-b border-border px-5 py-4 bg-muted/30">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400">
              <Mic className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-foreground">AI Mock Interviewer</h2>
              <p className="text-xs text-muted-foreground">Live AI-generated questions &amp; scoring</p>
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
                Add your Gemini API key in Settings to start a live AI Mock Interview.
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
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={selectedLevel}
                  onChange={(e) => setSelectedLevel(e.target.value)}
                  className="flex-1 h-9 px-3 rounded-xl border border-border bg-background text-xs text-foreground focus:outline-none focus:border-purple-400"
                >
                  {initialTopic && (
                    <option value={initialTopic}>{initialTopic}</option>
                  )}
                  {levels.map((lvl) => (
                    <option key={lvl.short} value={lvl.short}>
                      {lvl.short}
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => handleStartQuestion()}
                  disabled={loading}
                  className="h-9 px-4 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition disabled:opacity-50"
                >
                  {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                  {question ? "Next Question" : "Ask Question"}
                </button>
              </div>

              {error && (
                <div className="rounded-xl border border-red-500/30 bg-red-950/30 p-3 text-xs text-red-300">
                  {error}
                </div>
              )}

              {question && (
                <div className="space-y-3">
                  <div className="rounded-xl border border-purple-500/30 bg-purple-950/20 p-4 text-xs sm:text-sm font-medium text-foreground">
                    {question}
                  </div>
                  <textarea
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                    rows={4}
                    placeholder="Type your interview answer here..."
                    className="w-full rounded-xl border border-border bg-background p-3 text-xs text-foreground focus:outline-none focus:border-purple-400"
                  />
                  <div className="flex justify-end">
                    <button
                      onClick={handleEvaluateAnswer}
                      disabled={loading || !answer.trim()}
                      className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-semibold inline-flex items-center gap-1.5 transition disabled:opacity-40"
                    >
                      <Send className="h-3.5 w-3.5" /> Evaluate Answer
                    </button>
                  </div>
                </div>
              )}

              {feedback && (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-4 text-xs leading-relaxed text-emerald-100 whitespace-pre-line">
                  {feedback}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}


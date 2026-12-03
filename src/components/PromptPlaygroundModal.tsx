import { useEffect, useMemo, useRef, useState } from "react";
import {
  Wand2,
  X,
  Sparkles,
  Loader2,
  Copy,
  Check,
  Undo2,
  AlertTriangle,
  CheckCircle2,
  History,
  GraduationCap,
  Trash2,
  RotateCcw,
  Eye,
  ArrowRight,
  FileText,
  TrendingUp,
  UserCheck,
  ListChecks,
  Braces,
  ShieldAlert,
  BookOpen,
  Zap,
  Layers,
  GripVertical,
  Sliders,
  Cpu,
} from "lucide-react";
import {
  analyzePromptAndContext,
  PRACTICE_EXERCISES,
  runLiveChecks,
  validateReviewResult,
  type LiveHint,
  type PracticeExercise,
  type ReviewIssue,
  type StudioReviewResult,
} from "@/utils/promptStudioEngine";
import {
  addHistoryVersion,
  clearHistory,
  compareVersions,
  computeLearningProgress,
  deleteHistoryVersion,
  getNextRecommendedExercise,
  isHistoryEnabled,
  loadHistory,
  loadStudioDraft,
  saveStudioDraft,
  setHistoryEnabled,
  type StudioHistoryVersion,
} from "@/utils/promptStudioStorage";

interface PromptPlaygroundModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenKeySettings?: () => void;
}

type StudioTab = "studio" | "history" | "practice";

interface UndoSnapshot {
  prompt: string;
  context: string;
  label: string;
}

interface StudioAITool {
  id: string;
  side: "left" | "right";
  label: string;
  shortDesc: string;
  badge: string;
  snippet: string;
  detectRegex: RegExp;
}

const STUDIO_AI_TOOLS: StudioAITool[] = [
  // Left-hand Photoshop-style AI Tools (Structure & Engineering)
  {
    id: "role-persona",
    side: "left",
    label: "Role / Persona",
    shortDesc: "Assign expert identity",
    badge: "ROLE",
    snippet: "Act as a senior domain expert with deep practical experience.",
    detectRegex: /\b(act as|you are a|role:|persona:)/i,
  },
  {
    id: "step-by-step",
    side: "left",
    label: "Step-by-Step",
    shortDesc: "Chain-of-thought reasoning",
    badge: "COT",
    snippet: "Think step-by-step and explain your reasoning before giving the final answer.",
    detectRegex: /\b(step-by-step|step by step|reasoning|think through)/i,
  },
  {
    id: "output-format",
    side: "left",
    label: "Output Format",
    shortDesc: "Structured response",
    badge: "FMT",
    snippet: "Format the output cleanly using clear headings, bullet points, and code blocks where applicable.",
    detectRegex: /\b(format|json|markdown|bullet|table|headings)/i,
  },
  {
    id: "constraints",
    side: "left",
    label: "Constraints",
    shortDesc: "Strict rules & boundaries",
    badge: "RULE",
    snippet: "Constraints: Be concise, avoid filler, and do not invent unverified facts.",
    detectRegex: /\b(constraint|avoid|do not|must not|strictly|concise)/i,
  },
  {
    id: "few-shot",
    side: "left",
    label: "Examples",
    shortDesc: "Add few-shot pattern",
    badge: "EX",
    snippet: "Include 1-2 concrete examples to illustrate the expected output.",
    detectRegex: /\b(example|e\.g\.|for instance|sample)/i,
  },
  {
    id: "edge-cases",
    side: "left",
    label: "Edge Cases",
    shortDesc: "Failure modes & checks",
    badge: "EDGE",
    snippet: "Also highlight potential edge cases, failure modes, and how to handle them.",
    detectRegex: /\b(edge case|failure mode|error handling|fallback)/i,
  },
  // Right-hand Photoshop-style Quick Boosters (Tone & Quality)
  {
    id: "crisp-concise",
    side: "right",
    label: "Crisp & Concise",
    shortDesc: "Zero fluff, direct answer",
    badge: "TONE",
    snippet: "Keep the response crisp, direct, and actionable with zero unnecessary fluff.",
    detectRegex: /\b(crisp|direct|actionable|no fluff)/i,
  },
  {
    id: "deep-technical",
    side: "right",
    label: "Deep Technical",
    shortDesc: "Architecture & tradeoffs",
    badge: "DEPTH",
    snippet: "Go deep into technical details, trade-offs, and underlying mechanisms.",
    detectRegex: /\b(trade-?off|architecture|deep|mechanism|under the hood)/i,
  },
  {
    id: "production-ready",
    side: "right",
    label: "Production Ready",
    shortDesc: "Clean, typed, testable",
    badge: "PROD",
    snippet: "Ensure all code/solutions are production-ready, cleanly typed, and maintainable.",
    detectRegex: /\b(production-ready|production ready|maintainable|typed)/i,
  },
  {
    id: "security-perf",
    side: "right",
    label: "Security & Perf",
    shortDesc: "Audit bottlenecks & risks",
    badge: "SEC",
    snippet: "Check for performance bottlenecks, security risks, and scalability issues.",
    detectRegex: /\b(security|performance|bottleneck|scalability)/i,
  },
];

export function PromptPlaygroundModal({
  isOpen,
  onClose,
}: PromptPlaygroundModalProps) {
  const [activeTab, setActiveTab] = useState<StudioTab>("studio");
  const [rawPrompt, setRawPrompt] = useState(() => loadStudioDraft()?.prompt ?? "");
  const [contextText, setContextText] = useState(() => loadStudioDraft()?.context ?? "");
  const [showContextBox, setShowContextBox] = useState(() => Boolean(loadStudioDraft()?.context));

  const [liveHints, setLiveHints] = useState<LiveHint[]>([]);
  const [review, setReview] = useState<StudioReviewResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [undoStack, setUndoStack] = useState<UndoSnapshot[]>([]);
  const [previewIssueId, setPreviewIssueId] = useState<string | null>(null);
  const [factAnswers, setFactAnswers] = useState<Record<string, string>>({});
  const [copiedVersionId, setCopiedVersionId] = useState<string | null>(null);

  const [history, setHistory] = useState<StudioHistoryVersion[]>(() => loadHistory());
  const [historyOn, setHistoryOn] = useState<boolean>(() => isHistoryEnabled());
  const [compareIds, setCompareIds] = useState<[string, string] | null>(null);

  const [activeExercise, setActiveExercise] = useState<PracticeExercise | null>(null);
  const [showWorkedExample, setShowWorkedExample] = useState(false);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [lastAppliedTool, setLastAppliedTool] = useState<string | null>(null);

  const latestRequestIdRef = useRef<string>("");
  const promptInputRef = useRef<HTMLTextAreaElement | null>(null);
  const contextInputRef = useRef<HTMLTextAreaElement | null>(null);

  // Persist draft on change for reload recovery
  useEffect(() => {
    saveStudioDraft(rawPrompt, contextText);
  }, [rawPrompt, contextText]);

  // Debounced lightweight local checks while typing
  useEffect(() => {
    const timer = setTimeout(() => {
      setLiveHints(runLiveChecks(rawPrompt, contextText));
    }, 300);
    return () => clearTimeout(timer);
  }, [rawPrompt, contextText]);

  const isDraftChanged = useMemo(() => {
    if (!review) return false;
    return rawPrompt !== review.draftSnapshot || contextText !== review.contextSnapshot;
  }, [review, rawPrompt, contextText]);

  const progress = useMemo(() => computeLearningProgress(history), [history]);
  const recommendedExercise = useMemo(() => getNextRecommendedExercise(history), [history]);

  const comparison = useMemo(() => {
    if (history.length < 2) return null;
    if (compareIds) {
      const prev = history.find((h) => h.id === compareIds[1]);
      const next = history.find((h) => h.id === compareIds[0]);
      if (prev && next) return compareVersions(prev, next);
    }
    return compareVersions(history[1], history[0]);
  }, [history, compareIds]);

  if (!isOpen) return null;

  function pushUndo(label: string) {
    setUndoStack((prev) => [...prev.slice(-14), { prompt: rawPrompt, context: contextText, label }]);
  }

  function handleUndo() {
    if (undoStack.length === 0) return;
    const last = undoStack[undoStack.length - 1];
    setRawPrompt(last.prompt);
    setContextText(last.context);
    setUndoStack((prev) => prev.slice(0, -1));
  }

  async function handleReview() {
    if (!rawPrompt.trim()) {
      setError("Please enter a prompt before running a review.");
      return;
    }

    const requestId = `req_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    latestRequestIdRef.current = requestId;
    setLoading(true);
    setError(null);
    setPreviewIssueId(null);

    try {
      // Simulate brief async turn so out-of-order protection is exercised cleanly
      await new Promise((r) => setTimeout(r, 120));
      if (latestRequestIdRef.current !== requestId) return;

      const result = analyzePromptAndContext(rawPrompt, contextText, requestId);
      if (!validateReviewResult(result)) {
        throw new Error("Invalid review structure returned.");
      }

      if (latestRequestIdRef.current !== requestId) return;
      setReview(result);

      if (historyOn) {
        const updated = addHistoryVersion(rawPrompt, contextText, result);
        setHistory(updated);
      }
    } catch (err: any) {
      if (latestRequestIdRef.current === requestId) {
        setError(err?.message || "Failed to analyze prompt.");
      }
    } finally {
      if (latestRequestIdRef.current === requestId) {
        setLoading(false);
      }
    }
  }

  function handleApplyProposedFix(issue: ReviewIssue) {
    if (!issue.proposedPrompt && !issue.proposedContext) return;
    pushUndo(`Apply fix: ${issue.title}`);
    if (issue.proposedPrompt) setRawPrompt(issue.proposedPrompt);
    if (issue.proposedContext) {
      setContextText(issue.proposedContext);
      setShowContextBox(true);
    }
    setPreviewIssueId(null);
  }

  function handleInsertFactAnswer(issue: ReviewIssue) {
    const answer = (factAnswers[issue.id] || "").trim();
    if (!answer) return;
    pushUndo(`Insert answer: ${issue.title}`);
    if (issue.missingFactTarget === "context") {
      setContextText((prev) => (prev.trim() ? `${prev.trim()}\n${answer}` : answer));
      setShowContextBox(true);
    } else {
      setRawPrompt((prev) => (prev.trim() ? `${prev.trim()} ${answer}` : answer));
    }
    setFactAnswers((prev) => ({ ...prev, [issue.id]: "" }));
  }

  function handleUseVersion(promptText: string) {
    pushUndo("Use copy-ready version");
    setRawPrompt(promptText);
  }

  function handleCopyVersion(id: string, text: string) {
    navigator.clipboard.writeText(text);
    setCopiedVersionId(id);
    setTimeout(() => setCopiedVersionId(null), 1800);
  }

  function handleRestoreVersion(ver: StudioHistoryVersion) {
    pushUndo("Restore version");
    setRawPrompt(ver.prompt);
    setContextText(ver.context);
    setShowContextBox(Boolean(ver.context));
    setReview(ver.review);
    setActiveTab("studio");
  }

  function handleStartExercise(ex: PracticeExercise) {
    pushUndo(`Start practice: ${ex.title}`);
    setActiveExercise(ex);
    setShowWorkedExample(false);
    setRawPrompt(ex.initialPrompt);
    setContextText(ex.initialContext);
    setShowContextBox(Boolean(ex.initialContext));
    setReview(null);
    setActiveTab("studio");
  }

  function applyStudioTool(toolId: string) {
    const tool = STUDIO_AI_TOOLS.find((t) => t.id === toolId);
    if (!tool) return;
    pushUndo(`Apply ${tool.label}`);
    setRawPrompt((prev) => {
      const trimmed = prev.trim();
      if (!trimmed) {
        return tool.snippet;
      }
      if (trimmed.includes(tool.snippet)) {
        return prev;
      }
      return `${trimmed}\n\n${tool.snippet}`;
    });
    setLastAppliedTool(tool.label);
    setTimeout(() => {
      setLastAppliedTool((curr) => (curr === tool.label ? null : curr));
    }, 2000);
    promptInputRef.current?.focus();
  }

  function renderToolIcon(toolId: string) {
    switch (toolId) {
      case "role-persona":
        return <UserCheck className="h-3.5 w-3.5 text-emerald-400" />;
      case "step-by-step":
        return <ListChecks className="h-3.5 w-3.5 text-cyan-400" />;
      case "output-format":
        return <Braces className="h-3.5 w-3.5 text-violet-400" />;
      case "constraints":
        return <ShieldAlert className="h-3.5 w-3.5 text-amber-400" />;
      case "few-shot":
        return <BookOpen className="h-3.5 w-3.5 text-sky-400" />;
      case "edge-cases":
        return <AlertTriangle className="h-3.5 w-3.5 text-rose-400" />;
      case "crisp-concise":
        return <Zap className="h-3.5 w-3.5 text-emerald-400" />;
      case "deep-technical":
        return <Cpu className="h-3.5 w-3.5 text-cyan-400" />;
      case "production-ready":
        return <CheckCircle2 className="h-3.5 w-3.5 text-teal-400" />;
      default:
        return <Sliders className="h-3.5 w-3.5 text-amber-400" />;
    }
  }

  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm ${activeTab === "studio" ? "p-0" : "p-2 sm:p-4"}`}>
      <div className={`w-full ${activeTab === "studio" ? "h-full max-w-none max-h-none rounded-none border-0" : "max-w-3xl max-h-[92vh] rounded-2xl border border-emerald-500/30"} bg-card shadow-2xl overflow-hidden flex flex-col transition-all`}>
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 sm:px-5 py-3.5 bg-muted/30">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Wand2 className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-foreground">AI Prompt Studio</h2>
              <p className="text-[11px] sm:text-xs text-muted-foreground">
                Interactive Prompt &amp; Context Engineering
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveTab("studio")}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition ${
                activeTab === "studio"
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Studio
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("history")}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1 transition ${
                activeTab === "history"
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <History className="h-3.5 w-3.5" />
              History ({history.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("practice")}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1 transition ${
                activeTab === "practice"
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <GraduationCap className="h-3.5 w-3.5" />
              Practice
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="ml-1 h-8 w-8 rounded-full border border-border bg-background hover:bg-muted grid place-items-center text-muted-foreground hover:text-foreground transition"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {activeTab === "studio" && (
            <div className="grid grid-cols-1 lg:grid-cols-[205px_minmax(0,1fr)_225px] gap-4 items-start">
              {/* Left Sidebar: Photoshop-style AI Tools Dock */}
              <aside className="rounded-xl border border-border bg-muted/20 p-2.5 space-y-2 lg:sticky lg:top-0">
                <div className="flex items-center justify-between px-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    AI Tools
                  </span>
                  <span className="text-[10px] text-emerald-400">Drag / Click</span>
                </div>
                <div className="grid grid-cols-2 lg:grid-cols-1 gap-1.5">
                  {STUDIO_AI_TOOLS.filter((t) => t.side === "left").map((tool) => {
                    const isActive = tool.detectRegex.test(rawPrompt);
                    return (
                      <div
                        key={tool.id}
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.setData("text/plain", tool.id);
                          e.dataTransfer.effectAllowed = "copy";
                        }}
                        onClick={() => applyStudioTool(tool.id)}
                        title={`Drag onto prompt or click to add: ${tool.snippet}`}
                        className={`group cursor-grab active:cursor-grabbing rounded-lg border px-2.5 py-2 transition flex items-center gap-2 select-none ${
                          isActive
                            ? "border-emerald-500/40 bg-emerald-500/10"
                            : "border-border bg-background/70 hover:border-emerald-500/30 hover:bg-muted/60"
                        }`}
                      >
                        <GripVertical className="h-3 w-3 text-muted-foreground/50 group-hover:text-emerald-400 shrink-0" />
                        <div className="shrink-0">{renderToolIcon(tool.id)}</div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[11px] font-semibold text-foreground truncate">
                              {tool.label}
                            </span>
                            <span className="text-[9px] font-mono px-1 py-0.5 rounded bg-muted text-muted-foreground">
                              {tool.badge}
                            </span>
                          </div>
                          <div className="text-[10px] text-muted-foreground truncate">
                            {tool.shortDesc}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </aside>

              {/* Center Canvas: Prompt & Context Artboard */}
              <div className="space-y-4 min-w-0">
              {activeExercise && (
                <div className="rounded-xl border border-teal-500/30 bg-teal-950/20 p-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-semibold text-teal-300">
                      Practice: {activeExercise.title}
                    </div>
                    <p className="text-[11px] text-muted-foreground">{activeExercise.description}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowWorkedExample((v) => !v)}
                      className="px-2.5 py-1 rounded-lg border border-teal-500/40 text-[11px] font-medium text-teal-300 hover:bg-teal-500/10 transition"
                    >
                      {showWorkedExample ? "Hide worked example" : "Reveal worked example"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveExercise(null)}
                      className="text-[11px] text-muted-foreground hover:text-foreground"
                    >
                      Exit
                    </button>
                  </div>
                  {showWorkedExample && (
                    <div className="w-full mt-2 pt-2 border-t border-teal-500/20 space-y-1.5 text-xs">
                      <div className="font-semibold text-emerald-300">Worked Example Prompt:</div>
                      <div className="p-2 rounded-lg bg-background/70 border border-border text-foreground/90">
                        {activeExercise.workedExamplePrompt}
                      </div>
                      {activeExercise.workedExampleContext && (
                        <>
                          <div className="font-semibold text-emerald-300">Worked Example Context:</div>
                          <pre className="p-2 rounded-lg bg-background/70 border border-border text-[11px] whitespace-pre-wrap text-foreground/85">
                            {activeExercise.workedExampleContext}
                          </pre>
                        </>
                      )}
                      <p className="text-[11px] text-muted-foreground">
                        {activeExercise.workedExampleExplanation}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Prompt Editor (Drop Zone) */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = "copy";
                  if (!isDraggingOver) setIsDraggingOver(true);
                }}
                onDragLeave={() => setIsDraggingOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDraggingOver(false);
                  const toolId = e.dataTransfer.getData("text/plain");
                  if (toolId) applyStudioTool(toolId);
                }}
                className={`space-y-2 rounded-xl transition-all ${
                  isDraggingOver
                    ? "p-2.5 border-2 border-dashed border-emerald-400 bg-emerald-500/10 ring-2 ring-emerald-500/20"
                    : ""
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <label className="text-xs font-semibold text-foreground">Prompt Canvas</label>
                    {isDraggingOver && (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 animate-pulse">
                        Drop AI Tool to enhance
                      </span>
                    )}
                    {lastAppliedTool && !isDraggingOver && (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                        + {lastAppliedTool} applied
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {undoStack.length > 0 && (
                      <button
                        type="button"
                        onClick={handleUndo}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-border bg-background hover:bg-muted text-[11px] text-muted-foreground hover:text-foreground transition"
                      >
                        <Undo2 className="h-3 w-3" />
                        Undo
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setShowContextBox((v) => !v)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 text-[11px] text-emerald-300 hover:bg-emerald-500/20 transition"
                    >
                      <FileText className="h-3 w-3" />
                      {showContextBox ? "Hide Context" : "Add Context (Logs / Code / Notes)"}
                    </button>
                  </div>
                </div>

                <textarea
                  ref={promptInputRef}
                  value={rawPrompt}
                  onChange={(e) => setRawPrompt(e.target.value)}
                  rows={12}
                  placeholder="Paste or write your prompt here to score and enhance it..."
                  className="w-full min-h-[260px] lg:min-h-[360px] rounded-xl border border-border bg-background p-3.5 text-xs sm:text-sm leading-relaxed text-foreground focus:outline-none focus:border-emerald-400 resize-y"
                />
              </div>

              {/* Separate Context Panel */}
              {showContextBox && (
                <div className="space-y-1.5 rounded-xl border border-border bg-muted/20 p-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-foreground">
                      Context (Notes, Logs, Code, Examples, Constraints)
                    </label>
                    <span className="text-[11px] text-emerald-400">
                      {contextText.trim()
                        ? `Included in review (${contextText.trim().length} chars)`
                        : "Empty — not included"}
                    </span>
                  </div>
                  <textarea
                    ref={contextInputRef}
                    value={contextText}
                    onChange={(e) => setContextText(e.target.value)}
                    rows={3}
                    placeholder="Paste component code, error logs, sample data, or constraints..."
                    className="w-full rounded-lg border border-border bg-background p-2.5 text-xs text-foreground focus:outline-none focus:border-emerald-400"
                  />
                </div>
              )}

              {/* Live Local Hints */}
              {liveHints.length > 0 && (
                <div className="space-y-1.5">
                  {liveHints.map((hint) => (
                    <div
                      key={hint.id}
                      className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-950/20 px-3 py-2 text-[11px] text-amber-200"
                    >
                      <AlertTriangle className="h-3.5 w-3.5 text-amber-400 shrink-0 mt-0.5" />
                      <span>{hint.message}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Action Row */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {isDraftChanged && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-medium text-amber-300">
                      Draft changed
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleReview}
                  disabled={loading || !rawPrompt.trim()}
                  className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-semibold inline-flex items-center gap-1.5 transition disabled:opacity-40"
                >
                  {loading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5" />
                  )}
                  {review ? "Re-score & Enhance Prompt" : "Score & Enhance Prompt"}
                </button>
              </div>

              {error && (
                <div className="rounded-xl border border-red-500/30 bg-red-950/30 p-3 text-xs text-red-300">
                  {error}
                </div>
              )}

              {/* Review Results */}
              {review && (
                <div className="space-y-4 pt-1">
                  {/* Separate Scores */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3.5 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-emerald-300">
                          Prompt Engineering
                        </span>
                        <span className="text-sm font-bold text-emerald-400">
                          {review.promptScore}/10
                        </span>
                      </div>
                      <p className="text-[11px] text-muted-foreground">{review.promptRationale}</p>
                    </div>

                    <div className="rounded-xl border border-teal-500/30 bg-teal-950/20 p-3.5 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-teal-300">
                          Context Engineering
                        </span>
                        <span className="text-sm font-bold text-teal-400">
                          {review.contextStatus === "not_needed"
                            ? "Not needed"
                            : `${review.contextScore}/10`}
                        </span>
                      </div>
                      <p className="text-[11px] text-muted-foreground">{review.contextRationale}</p>
                    </div>
                  </div>

                  {/* Actionable Issues (max 3) */}
                  <div className="space-y-2.5">
                    <div className="text-xs font-semibold text-foreground">
                      Actionable Issues ({review.issues.length}/3)
                    </div>
                    {review.issues.length === 0 ? (
                      <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/15 p-3 text-xs text-emerald-300 flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4" />
                        Strong prompt and context! No major issues found.
                      </div>
                    ) : (
                      review.issues.map((issue) => (
                        <div
                          key={issue.id}
                          className="rounded-xl border border-border bg-muted/20 p-3.5 space-y-2"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                                  issue.severity === "Essential"
                                    ? "bg-red-500/20 text-red-300 border border-red-500/30"
                                    : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                                }`}
                              >
                                {issue.severity}
                              </span>
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-background border border-border text-muted-foreground uppercase">
                                {issue.category}
                              </span>
                              <span className="text-xs font-semibold text-foreground">
                                {issue.title}
                              </span>
                            </div>
                          </div>

                          {issue.affectedText && (
                            <div className="text-[11px] text-amber-300/90 bg-background/60 border border-border rounded px-2 py-1">
                              Affected: &ldquo;{issue.affectedText}&rdquo;
                            </div>
                          )}

                          <p className="text-[11px] text-muted-foreground">
                            <strong className="text-foreground/80">Why it matters:</strong>{" "}
                            {issue.whyItMatters}
                          </p>
                          <p className="text-[11px] text-emerald-300/90">
                            <strong>Fix:</strong> {issue.concreteFix}
                          </p>

                          {/* Missing Fact Question */}
                          {issue.missingFactQuestion && (
                            <div className="pt-1 space-y-1.5">
                              <div className="text-[11px] font-medium text-teal-300">
                                {issue.missingFactQuestion}
                              </div>
                              <div className="flex gap-2">
                                <input
                                  type="text"
                                  value={factAnswers[issue.id] || ""}
                                  onChange={(e) =>
                                    setFactAnswers((prev) => ({
                                      ...prev,
                                      [issue.id]: e.target.value,
                                    }))
                                  }
                                  placeholder={issue.missingFactPlaceholder || "Type your answer..."}
                                  className="flex-1 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs text-foreground focus:outline-none focus:border-emerald-400"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleInsertFactAnswer(issue)}
                                  disabled={!(factAnswers[issue.id] || "").trim()}
                                  className="px-3 py-1.5 rounded-lg bg-emerald-500 text-slate-950 text-[11px] font-semibold hover:bg-emerald-400 disabled:opacity-40 transition"
                                >
                                  Insert
                                </button>
                              </div>
                            </div>
                          )}

                          {/* Guided Actions */}
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => {
                                if (issue.category === "context") {
                                  setShowContextBox(true);
                                  setTimeout(() => contextInputRef.current?.focus(), 50);
                                } else {
                                  promptInputRef.current?.focus();
                                }
                              }}
                              className="px-2.5 py-1 rounded-lg border border-border bg-background hover:bg-muted text-[11px] text-foreground transition"
                            >
                              Edit myself
                            </button>

                            {(issue.proposedPrompt || issue.proposedContext) && (
                              <button
                                type="button"
                                onClick={() =>
                                  setPreviewIssueId((id) => (id === issue.id ? null : issue.id))
                                }
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20 text-[11px] text-emerald-300 transition"
                              >
                                <Eye className="h-3 w-3" />
                                {previewIssueId === issue.id ? "Hide preview" : "Preview fix"}
                              </button>
                            )}
                          </div>

                          {previewIssueId === issue.id && issue.proposedPrompt && (
                            <div className="mt-2 rounded-lg border border-emerald-500/30 bg-background/80 p-2.5 space-y-2 text-[11px]">
                              <div className="font-semibold text-emerald-300">Proposed change:</div>
                              <div className="text-muted-foreground line-through">{rawPrompt}</div>
                              <div className="text-foreground">{issue.proposedPrompt}</div>
                              <button
                                type="button"
                                onClick={() => handleApplyProposedFix(issue)}
                                className="px-3 py-1 rounded-lg bg-emerald-500 text-slate-950 font-semibold hover:bg-emerald-400 transition"
                              >
                                Apply
                              </button>
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>

                  {/* Copy-Ready Versions */}
                  <div className="space-y-2.5">
                    <div className="text-xs font-semibold text-foreground">Copy-Ready Versions</div>
                    <div className="grid grid-cols-1 gap-2.5">
                      {review.versions.map((ver) => (
                        <div
                          key={ver.id}
                          className="rounded-xl border border-border bg-background/70 p-3 space-y-2"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <span className="text-xs font-semibold text-emerald-300">
                                {ver.label}
                              </span>
                              <span className="ml-2 text-[11px] text-muted-foreground">
                                {ver.whenItFits}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleCopyVersion(ver.id, ver.prompt)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-border bg-muted/40 hover:bg-muted text-[11px] text-foreground transition"
                              >
                                {copiedVersionId === ver.id ? (
                                  <>
                                    <Check className="h-3 w-3 text-emerald-400" />
                                    Copied
                                  </>
                                ) : (
                                  <>
                                    <Copy className="h-3 w-3" />
                                    Copy
                                  </>
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleUseVersion(ver.prompt)}
                                className="px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-500/40 hover:bg-emerald-500/30 text-[11px] font-medium text-emerald-300 transition"
                              >
                                Use this version
                              </button>
                            </div>
                          </div>
                          <pre className="text-[11px] text-foreground/90 whitespace-pre-wrap font-sans">
                            {ver.prompt}
                          </pre>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
              </div>

              {/* Right Sidebar: Photoshop-style AI Boosters & Active Layers */}
              <aside className="rounded-xl border border-border bg-muted/20 p-2.5 space-y-3 lg:sticky lg:top-0">
                <div className="space-y-2">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                      AI Boosters
                    </span>
                    <span className="text-[10px] text-emerald-400">Drag / Click</span>
                  </div>
                  <div className="grid grid-cols-2 lg:grid-cols-1 gap-1.5">
                    {STUDIO_AI_TOOLS.filter((t) => t.side === "right").map((tool) => {
                      const isActive = tool.detectRegex.test(rawPrompt);
                      return (
                        <div
                          key={tool.id}
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData("text/plain", tool.id);
                            e.dataTransfer.effectAllowed = "copy";
                          }}
                          onClick={() => applyStudioTool(tool.id)}
                          title={`Drag onto prompt or click to add: ${tool.snippet}`}
                          className={`group cursor-grab active:cursor-grabbing rounded-lg border px-2.5 py-2 transition flex items-center gap-2 select-none ${
                            isActive
                              ? "border-emerald-500/40 bg-emerald-500/10"
                              : "border-border bg-background/70 hover:border-emerald-500/30 hover:bg-muted/60"
                          }`}
                        >
                          <GripVertical className="h-3 w-3 text-muted-foreground/50 group-hover:text-emerald-400 shrink-0" />
                          <div className="shrink-0">{renderToolIcon(tool.id)}</div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-[11px] font-semibold text-foreground truncate">
                                {tool.label}
                              </span>
                              <span className="text-[9px] font-mono px-1 py-0.5 rounded bg-muted text-muted-foreground">
                                {tool.badge}
                              </span>
                            </div>
                            <div className="text-[10px] text-muted-foreground truncate">
                              {tool.shortDesc}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Active Layers Inspector */}
                <div className="border-t border-border pt-2.5 space-y-1.5">
                  <div className="flex items-center gap-1.5 px-1 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    <Layers className="h-3 w-3 text-emerald-400" />
                    Active Layers
                  </div>
                  <div className="space-y-1">
                    {STUDIO_AI_TOOLS.filter((t) => t.detectRegex.test(rawPrompt)).length === 0 ? (
                      <div className="text-[10px] text-muted-foreground px-1 py-1.5 rounded-lg bg-background/40 border border-dashed border-border">
                        Drag tools from Left or Right onto the Prompt Canvas to stack enhancements.
                      </div>
                    ) : (
                      STUDIO_AI_TOOLS.filter((t) => t.detectRegex.test(rawPrompt)).map((t) => (
                        <div
                          key={t.id}
                          className="flex items-center justify-between px-2 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/25 text-[10px] text-emerald-300"
                        >
                          <span className="truncate font-medium">{t.label}</span>
                          <Check className="h-3 w-3 shrink-0" />
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </aside>
            </div>
          )}

          {activeTab === "history" && (
            <div className="space-y-4">
              {/* Compact Progress View */}
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/15 p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                    <TrendingUp className="h-3.5 w-3.5" />
                    Learning Progress
                  </div>
                  <label className="flex items-center gap-1.5 text-[11px] text-muted-foreground cursor-pointer">
                    <input
                      type="checkbox"
                      checked={historyOn}
                      onChange={(e) => {
                        setHistoryOn(e.target.checked);
                        setHistoryEnabled(e.target.checked);
                      }}
                      className="accent-emerald-500"
                    />
                    Save history
                  </label>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
                  <div className="rounded-lg bg-background/60 border border-border p-2">
                    <div className="text-muted-foreground">Reviewed Drafts</div>
                    <div className="text-sm font-bold text-foreground">
                      {progress.reviewedDraftsCount}
                    </div>
                  </div>
                  <div className="rounded-lg bg-background/60 border border-border p-2">
                    <div className="text-muted-foreground">Recurring Issues</div>
                    <div className="text-foreground font-medium">
                      {progress.recurringIssues.length > 0
                        ? progress.recurringIssues.map((i) => `${i.title} (${i.count})`).join(", ")
                        : "None yet"}
                    </div>
                  </div>
                  <div className="rounded-lg bg-background/60 border border-border p-2">
                    <div className="text-muted-foreground">Skills Improved</div>
                    <div className="text-emerald-300 font-medium">
                      {progress.improvedSkills.length > 0
                        ? progress.improvedSkills.join(", ")
                        : "Review 2+ drafts to track"}
                    </div>
                  </div>
                </div>
              </div>

              {/* Before / After Comparison */}
              {comparison && (
                <div className="rounded-xl border border-teal-500/30 bg-teal-950/15 p-3.5 space-y-2">
                  <div className="text-xs font-semibold text-teal-300">
                    Latest Comparison (Previous vs Latest)
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div className="rounded-lg bg-background/60 border border-border p-2">
                      <div className="text-muted-foreground">Previous</div>
                      <div className="font-semibold text-foreground">
                        Prompt {comparison.prev.review.promptScore}/10 | Context{" "}
                        {comparison.prev.review.contextStatus === "not_needed"
                          ? "Not needed"
                          : `${comparison.prev.review.contextScore}/10`}
                      </div>
                    </div>
                    <div className="rounded-lg bg-background/60 border border-border p-2">
                      <div className="text-muted-foreground">Latest</div>
                      <div className="font-semibold text-emerald-300">
                        Prompt {comparison.next.review.promptScore}/10 | Context{" "}
                        {comparison.next.review.contextStatus === "not_needed"
                          ? "Not needed"
                          : `${comparison.next.review.contextScore}/10`}
                      </div>
                    </div>
                  </div>
                  <div className="text-[11px] space-y-1">
                    <div>
                      <span className="text-emerald-300 font-medium">Resolved:</span>{" "}
                      {comparison.resolvedIssues.length > 0
                        ? comparison.resolvedIssues.map((i) => i.title).join(", ")
                        : "None"}
                    </div>
                    <div>
                      <span className="text-amber-300 font-medium">Remaining:</span>{" "}
                      {comparison.remainingIssues.length > 0
                        ? comparison.remainingIssues.map((i) => i.title).join(", ")
                        : "None"}
                    </div>
                    <div>
                      <span className="text-red-300 font-medium">New:</span>{" "}
                      {comparison.newIssues.length > 0
                        ? comparison.newIssues.map((i) => i.title).join(", ")
                        : "None"}
                    </div>
                  </div>
                </div>
              )}

              {/* History List */}
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-foreground">Saved Revisions</span>
                {history.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setHistory(clearHistory());
                      setCompareIds(null);
                    }}
                    className="text-[11px] text-red-300 hover:text-red-200 transition"
                  >
                    Clear history
                  </button>
                )}
              </div>

              {history.length === 0 ? (
                <div className="rounded-xl border border-border bg-muted/20 p-4 text-center text-xs text-muted-foreground">
                  No reviewed versions saved yet.
                </div>
              ) : (
                <div className="space-y-2">
                  {history.map((ver) => (
                    <div
                      key={ver.id}
                      className="rounded-xl border border-border bg-background/60 p-3 flex flex-wrap items-center justify-between gap-2"
                    >
                      <div className="space-y-0.5 max-w-md">
                        <div className="text-xs font-medium text-foreground truncate">
                          {ver.prompt}
                        </div>
                        <div className="text-[11px] text-muted-foreground">
                          Prompt {ver.review.promptScore}/10 • Context{" "}
                          {ver.review.contextStatus === "not_needed"
                            ? "Not needed"
                            : `${ver.review.contextScore}/10`}{" "}
                          • {new Date(ver.createdAt).toLocaleTimeString()}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleRestoreVersion(ver)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-emerald-500/40 bg-emerald-500/10 text-[11px] text-emerald-300 hover:bg-emerald-500/20 transition"
                        >
                          <RotateCcw className="h-3 w-3" />
                          Restore
                        </button>
                        <button
                          type="button"
                          onClick={() => setHistory(deleteHistoryVersion(ver.id))}
                          aria-label="Delete version"
                          className="p-1.5 rounded-lg border border-border text-muted-foreground hover:text-red-300 transition"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "practice" && (
            <div className="space-y-4">
              {history.length > 0 && (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3.5 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-semibold text-emerald-300 uppercase">
                      Recommended Next (Based on your history)
                    </div>
                    <div className="text-xs font-semibold text-foreground">
                      {recommendedExercise.title}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleStartExercise(recommendedExercise)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500 text-slate-950 text-xs font-semibold hover:bg-emerald-400 transition"
                  >
                    Start <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              <div className="space-y-2.5">
                {PRACTICE_EXERCISES.map((ex) => (
                  <div
                    key={ex.id}
                    className="rounded-xl border border-border bg-muted/20 p-3.5 flex flex-wrap items-center justify-between gap-2"
                  >
                    <div className="space-y-1 max-w-lg">
                      <div className="text-xs font-semibold text-foreground">{ex.title}</div>
                      <p className="text-[11px] text-muted-foreground">{ex.description}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleStartExercise(ex)}
                      className="px-3 py-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 text-xs font-medium text-emerald-300 hover:bg-emerald-500/20 transition"
                    >
                      Practice
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

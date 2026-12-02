import { useEffect, useMemo, useRef, useState } from "react";
import { Briefcase, ChevronDown, ChevronUp, Sparkles, X } from "lucide-react";
import heroCharacter from "@/assets/hero-character-tight.png";
import rawRolesMd from "../../ai-learning-notes/16-ai-roles-a-to-z.md?raw";

interface AIRolesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface RoleItem {
  letter: string;
  title: string;
  description: string;
}

function parseRolesMarkdown(md: string): Record<string, RoleItem[]> {
  const grouped: Record<string, RoleItem[]> = {};
  let currentLetter = "";

  for (const rawLine of md.split(/\r?\n/)) {
    const line = rawLine.trim();
    const headingMatch = line.match(/^##\s+([A-Z])$/);
    if (headingMatch) {
      currentLetter = headingMatch[1];
      if (!grouped[currentLetter]) grouped[currentLetter] = [];
      continue;
    }

    const itemMatch = line.match(/^\*\s+\*\*(.+?):\*\*\s*(.+)$/);
    if (itemMatch && currentLetter) {
      grouped[currentLetter].push({
        letter: currentLetter,
        title: itemMatch[1].trim(),
        description: itemMatch[2].trim(),
      });
    }
  }

  return grouped;
}

function getInitials(title: string): string {
  const words = title.replace(/[^a-zA-Z\s]/g, "").trim().split(/\s+/);
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

function getRoleDetails(title: string, description: string) {
  const t = title.toLowerCase();
  if (t.includes("architect") || t.includes("infrastructure") || t.includes("cloud")) {
    return {
      responsibilities: [
        "Design end-to-end scalable AI system architecture, GPU clusters & serving pipelines.",
        "Select optimal LLMs, Vector DBs, caching layers & fallback routing strategies.",
        "Enforce enterprise security, latency SLAs, and cost-optimization across teams.",
      ],
      skills: ["System Design", "Kubernetes / GPUs", "vLLM / Ray", "Vector DBs", "LLMOps"],
    };
  }
  if (t.includes("agent") || t.includes("bot") || t.includes("conversational")) {
    return {
      responsibilities: [
        "Build autonomous multi-step agents with reliable tool-calling & MCP integrations.",
        "Design state graphs, short/long-term memory & human-in-the-loop approval gates.",
        "Prevent infinite loops, hallucinated tool args & handle graceful error recovery.",
      ],
      skills: ["MCP", "LangGraph", "Function Calling", "State Memory", "AI Evals"],
    };
  }
  if (t.includes("security") || t.includes("safety") || t.includes("ethics") || t.includes("privacy")) {
    return {
      responsibilities: [
        "Red-team models for prompt injection, jailbreaks, and sensitive data leaks.",
        "Implement input/output guardrails, PII redaction & least-privilege tool access.",
        "Ensure compliance with AI governance, bias audits & safety alignment standards.",
      ],
      skills: ["Red Teaming", "Guardrails", "PII Filtering", "Alignment", "OWASP LLM"],
    };
  }
  if (t.includes("research") || t.includes("scientist") || t.includes("deep learning") || t.includes("llm")) {
    return {
      responsibilities: [
        "Experiment with transformer architectures, loss functions & scaling laws.",
        "Run large-scale pre-training, RLHF/DPO alignment & benchmark evaluations.",
        "Publish findings and translate cutting-edge papers into production prototypes.",
      ],
      skills: ["PyTorch", "Transformers", "Distributed Training", "CUDA", "RLHF / DPO"],
    };
  }
  if (t.includes("data") || t.includes("rag") || t.includes("knowledge") || t.includes("retrieval")) {
    return {
      responsibilities: [
        "Build clean ETL, chunking, embedding & hybrid search (BM25 + Vector) pipelines.",
        "Optimize retrieval precision with re-ranking, metadata filtering & knowledge graphs.",
        "Monitor data freshness, grounding accuracy & zero-hallucination citations.",
      ],
      skills: ["Embeddings", "Qdrant / pgvector", "Hybrid Search", "Re-ranking", "ETL"],
    };
  }
  return {
    responsibilities: [
      "Build and ship production AI features using LLM APIs, structured outputs & evals.",
      "Optimize prompt engineering, context budgets, latency & token cost per request.",
      "Collaborate across product & engineering to turn AI prototypes into reliable apps.",
    ],
    skills: ["LLM APIs", "Prompt Engineering", "Structured JSON", "RAG", "AI Evals"],
  };
}

export function AIRolesModal({ isOpen, onClose }: AIRolesModalProps) {
  const rolesByLetter = useMemo(() => parseRolesMarkdown(rawRolesMd), []);
  const letters = useMemo(() => Object.keys(rolesByLetter).sort(), [rolesByLetter]);

  const [activeLetter, setActiveLetter] = useState<string>(() => letters[0] ?? "A");
  const [roleSearch, setRoleSearch] = useState("");
  const activeRoles = roleSearch.trim()
    ? Object.values(rolesByLetter)
        .flat()
        .filter((r) => r.title.toLowerCase().includes(roleSearch.trim().toLowerCase()))
    : (rolesByLetter[activeLetter] ?? []);
  const [selectedRole, setSelectedRole] = useState<RoleItem | null>(
    () => activeRoles[0] ?? null
  );
  const [isDragOver, setIsDragOver] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);

  const letterListRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const list = rolesByLetter[activeLetter] ?? [];
    setSelectedRole(list[0] ?? null);
  }, [activeLetter, rolesByLetter]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const scrollLetters = (dir: "up" | "down") => {
    if (!letterListRef.current) return;
    letterListRef.current.scrollBy({
      top: dir === "up" ? -140 : 140,
      behavior: "smooth",
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl h-[82vh] rounded-2xl border border-border bg-surface shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-border bg-surface-2/60 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-primary/15 border border-primary/30 grid place-items-center text-primary">
              <Briefcase className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-foreground">
                AI Roles Explorer (A – Z)
              </h2>
              <p className="text-xs text-muted-foreground">
                Select a letter to explore AI career roles & specifications
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="h-8 w-8 rounded-full border border-border bg-surface hover:bg-surface-2 grid place-items-center text-muted-foreground hover:text-foreground transition-colors"
            title="Close (Esc)"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Main 3-Column Body */}
        <div className="flex-1 min-h-0 flex flex-row">
          {/* 1. Left: Scrolling A to Z Letters */}
          <div className="w-14 sm:w-16 border-r border-border bg-surface-2/40 flex flex-col items-center py-2 shrink-0">
            <button
              onClick={() => scrollLetters("up")}
              className="p-1 text-muted-foreground hover:text-foreground transition-colors"
              title="Scroll Up"
            >
              <ChevronUp className="h-4 w-4" />
            </button>

            <div
              ref={letterListRef}
              className="flex-1 w-full overflow-y-auto flex flex-col items-center gap-1 py-1 px-1.5 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
            >
              {letters.map((letter) => {
                const isActive = letter === activeLetter;
                return (
                  <button
                    key={letter}
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData("text/plain", `letter:${letter}`);
                      e.dataTransfer.effectAllowed = "move";
                    }}
                    onClick={() => {
                      setActiveLetter(letter);
                      setIsFlipped(false);
                    }}
                    className={`w-9 h-9 rounded-lg font-mono text-xs sm:text-sm font-bold transition-all shrink-0 cursor-grab active:cursor-grabbing ${
                      isActive
                        ? "bg-primary text-black shadow-[0_0_12px_rgba(52,199,89,0.5)]"
                        : "text-muted-foreground hover:text-foreground hover:bg-surface-2"
                    }`}
                  >
                    {letter}
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => scrollLetters("down")}
              className="p-1 text-muted-foreground hover:text-foreground transition-colors"
              title="Scroll Down"
            >
              <ChevronDown className="h-4 w-4" />
            </button>
          </div>

          {/* 2. Center + Right Content */}
          <div className="flex-1 min-w-0 grid grid-cols-1 md:grid-cols-12 gap-4 p-4 sm:p-6 overflow-y-auto">
            {/* Center: 3D Flashcard Role Profile (Drop Target + Click to Flip) */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragOver(true);
              }}
              onDragLeave={() => setIsDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragOver(false);
                const payload = e.dataTransfer.getData("text/plain");
                if (payload.startsWith("letter:")) {
                  const letter = payload.replace("letter:", "");
                  setActiveLetter(letter);
                  setIsFlipped(false);
                } else {
                  const found = activeRoles.find((r) => r.title === payload);
                  if (found) {
                    setSelectedRole(found);
                    setIsFlipped(false);
                  }
                }
              }}
              onClick={() => setIsFlipped((prev) => !prev)}
              className="md:col-span-5 [perspective:1000px] cursor-pointer min-h-[300px]"
            >
              <div
                className={`relative w-full h-full transition-transform duration-500 [transform-style:preserve-3d] ${
                  isFlipped ? "[transform:rotateY(180deg)]" : ""
                }`}
              >
                {/* Front Face */}
                <div
                  className={`absolute inset-0 [backface-visibility:hidden] bg-gradient-to-b from-primary/10 via-surface-2 to-surface flex flex-col items-center justify-end p-6 rounded-2xl border overflow-hidden transition-all ${
                    isDragOver
                      ? "border-primary ring-2 ring-primary/50 scale-[1.02] shadow-[0_0_35px_rgba(52,199,89,0.35)]"
                      : "border-border"
                  }`}
                >
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,oklch(0.72_0.16_160/0.25),transparent_70%)] pointer-events-none" />
                  <img
                    src={heroCharacter}
                    alt={selectedRole?.title ?? "Role Profile"}
                    className="relative z-10 w-44 sm:w-52 object-contain drop-shadow-[0_15px_30px_rgba(0,0,0,0.8)]"
                  />
                  <div className="relative z-10 mt-3 text-center">
                    <h3 className="text-sm sm:text-base font-bold text-foreground leading-tight">
                      {selectedRole?.title ?? `Letter ${activeLetter}`}
                    </h3>
                    <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 border border-primary/30 text-[11px] font-medium text-primary">
                      <Sparkles className="h-3 w-3" />
                      <span>Tap card to flip for responsibilities</span>
                    </div>
                  </div>
                </div>

                {/* Back Face (Detailed Responsibilities) */}
                <div className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)] bg-gradient-to-b from-surface-2 to-surface flex flex-col justify-between p-5 rounded-2xl border border-primary/40 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-primary/15 border border-primary/30 text-[11px] font-mono text-primary">
                        Category: {activeLetter}
                      </span>
                      <span className="text-[11px] font-mono text-muted-foreground">
                        Tap to flip back
                      </span>
                    </div>

                    <div>
                      <h3 className="text-base sm:text-lg font-bold text-foreground">
                        {selectedRole?.title ?? `Letter ${activeLetter}`}
                      </h3>
                      <p className="text-xs text-primary/90 mt-1 leading-relaxed">
                        {selectedRole?.description}
                      </p>
                    </div>

                    {selectedRole && (() => {
                      const details = getRoleDetails(selectedRole.title, selectedRole.description);
                      return (
                        <>
                          <div className="pt-2 border-t border-border/70">
                            <h4 className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground mb-1.5">
                              Key Responsibilities
                            </h4>
                            <ul className="space-y-1.5 text-xs text-foreground/90">
                              {details.responsibilities.map((item, idx) => (
                                <li key={idx} className="flex items-start gap-2 leading-relaxed">
                                  <span className="text-primary mt-0.5">•</span>
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="pt-2 border-t border-border/70">
                            <h4 className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground mb-1.5">
                              Core Stack & Skills
                            </h4>
                            <div className="flex flex-wrap gap-1.5">
                              {details.skills.map((skill) => (
                                <span
                                  key={skill}
                                  className="px-2 py-0.5 rounded-md bg-surface border border-border text-[11px] font-mono text-foreground/85"
                                >
                                  {skill}
                                </span>
                              ))}
                            </div>
                          </div>
                        </>
                      );
                    })()}
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Specification (Roles & Responsibilities Scrollable) */}
            <div className="md:col-span-7 flex flex-col rounded-2xl border border-border bg-surface-2/20 overflow-hidden min-h-[260px]">
              <div className="px-4 py-3 border-b border-border bg-surface-2/50 flex items-center justify-between gap-2 shrink-0">
                <h3 className="text-sm font-bold text-foreground tracking-wide">
                  AI Roles ({activeRoles.length})
                </h3>
                <div className="flex items-center gap-2">
                  <input
                    value={roleSearch}
                    onChange={(e) => setRoleSearch(e.target.value)}
                    placeholder="Search roles..."
                    className="h-7 w-36 px-2.5 rounded-lg border border-border bg-background text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
                  />
                  <span className="text-xs font-mono text-primary font-semibold">
                    [{roleSearch.trim() ? "ALL" : activeLetter}]
                  </span>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                {activeRoles.map((role) => {
                  const isSelected = selectedRole?.title === role.title;
                  return (
                    <button
                      key={role.title}
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData("text/plain", role.title);
                        e.dataTransfer.effectAllowed = "move";
                      }}
                      onClick={() => {
                        setSelectedRole(role);
                        setIsFlipped(false);
                      }}
                      className={`w-full text-left px-3.5 py-2.5 rounded-xl border transition-all cursor-grab active:cursor-grabbing ${
                        isSelected
                          ? "bg-primary/10 border-primary/40 shadow-sm"
                          : "bg-surface/60 border-border hover:border-primary/30 hover:bg-surface-2/60"
                      }`}
                    >
                      <div className="text-sm font-semibold text-foreground">
                        {role.title}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


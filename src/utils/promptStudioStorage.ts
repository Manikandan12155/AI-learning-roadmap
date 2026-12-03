import {
  PRACTICE_EXERCISES,
  type PracticeExercise,
  type ReviewIssue,
  type StudioReviewResult,
} from "./promptStudioEngine";

export interface StudioHistoryVersion {
  id: string;
  prompt: string;
  context: string;
  review: StudioReviewResult;
  createdAt: number;
}

export interface StudioDraftState {
  prompt: string;
  context: string;
  updatedAt: number;
}

export interface VersionComparison {
  prev: StudioHistoryVersion;
  next: StudioHistoryVersion;
  resolvedIssues: ReviewIssue[];
  remainingIssues: ReviewIssue[];
  newIssues: ReviewIssue[];
}

export interface LearningProgress {
  reviewedDraftsCount: number;
  recurringIssues: Array<{ id: string; title: string; count: number }>;
  improvedSkills: string[];
}

const DRAFT_KEY = "prompt_studio_draft_v1";
const HISTORY_KEY = "prompt_studio_history_v1";
const HISTORY_ENABLED_KEY = "prompt_studio_history_enabled_v1";

export function isHistoryEnabled(): boolean {
  try {
    const raw = localStorage.getItem(HISTORY_ENABLED_KEY);
    return raw === null ? true : raw === "true";
  } catch {
    return true;
  }
}

export function setHistoryEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(HISTORY_ENABLED_KEY, String(enabled));
  } catch {
    // Ignore storage errors
  }
}

export function saveStudioDraft(prompt: string, context: string): void {
  try {
    const payload: StudioDraftState = {
      prompt,
      context,
      updatedAt: Date.now(),
    };
    localStorage.setItem(DRAFT_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage errors
  }
}

export function loadStudioDraft(): StudioDraftState | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StudioDraftState;
    if (typeof parsed.prompt !== "string" || typeof parsed.context !== "string") {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function loadHistory(): StudioHistoryVersion[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveHistory(versions: StudioHistoryVersion[]): void {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(versions.slice(0, 30)));
  } catch {
    // Ignore storage errors
  }
}

export function addHistoryVersion(
  prompt: string,
  context: string,
  review: StudioReviewResult
): StudioHistoryVersion[] {
  if (!isHistoryEnabled()) return loadHistory();
  const next: StudioHistoryVersion = {
    id: `ver_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    prompt,
    context,
    review,
    createdAt: review.evaluatedAt,
  };
  const updated = [next, ...loadHistory()].slice(0, 30);
  saveHistory(updated);
  return updated;
}

export function deleteHistoryVersion(id: string): StudioHistoryVersion[] {
  const updated = loadHistory().filter((v) => v.id !== id);
  saveHistory(updated);
  return updated;
}

export function clearHistory(): StudioHistoryVersion[] {
  saveHistory([]);
  return [];
}

export function compareVersions(
  prev: StudioHistoryVersion,
  next: StudioHistoryVersion
): VersionComparison {
  const prevIds = new Set(prev.review.issues.map((i) => i.id));
  const nextIds = new Set(next.review.issues.map((i) => i.id));

  const resolvedIssues = prev.review.issues.filter((i) => !nextIds.has(i.id));
  const remainingIssues = next.review.issues.filter((i) => prevIds.has(i.id));
  const newIssues = next.review.issues.filter((i) => !prevIds.has(i.id));

  return {
    prev,
    next,
    resolvedIssues,
    remainingIssues,
    newIssues,
  };
}

const SKILL_LABELS: Record<string, string> = {
  clear_action: "Clear Action Verb",
  specific_symptom: "Specific Symptom",
  output_format: "Output Format",
  constraints: "Constraints & Scope",
  diagnostic_evidence: "Diagnostic Evidence",
};

export function computeLearningProgress(
  history: StudioHistoryVersion[]
): LearningProgress {
  const issueCounts = new Map<string, { title: string; count: number }>();
  for (const item of history) {
    for (const issue of item.review.issues) {
      const existing = issueCounts.get(issue.id);
      if (existing) {
        existing.count += 1;
      } else {
        issueCounts.set(issue.id, { title: issue.title, count: 1 });
      }
    }
  }

  const recurringIssues = Array.from(issueCounts.entries())
    .map(([id, data]) => ({ id, title: data.title, count: data.count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 3);

  const improvedSkills: string[] = [];
  if (history.length >= 2) {
    const oldest = history[history.length - 1];
    const newest = history[0];
    const oldStrengths = new Set(oldest.review.strengths || []);
    for (const s of newest.review.strengths || []) {
      if (!oldStrengths.has(s)) {
        improvedSkills.push(SKILL_LABELS[s] || s);
      }
    }
    if (newest.review.promptScore > oldest.review.promptScore && improvedSkills.length === 0) {
      improvedSkills.push("Overall Prompt Clarity");
    }
    if (
      newest.review.contextScore !== null &&
      oldest.review.contextScore !== null &&
      newest.review.contextScore > oldest.review.contextScore
    ) {
      improvedSkills.push("Context Grounding");
    }
  }

  return {
    reviewedDraftsCount: history.length,
    recurringIssues,
    improvedSkills,
  };
}

export function getNextRecommendedExercise(
  history: StudioHistoryVersion[]
): PracticeExercise {
  const progress = computeLearningProgress(history);
  if (progress.recurringIssues.length > 0) {
    const topIssueId = progress.recurringIssues[0].id;
    const match = PRACTICE_EXERCISES.find((ex) => ex.focusTag === topIssueId);
    if (match) return match;
  }
  return PRACTICE_EXERCISES[0];
}

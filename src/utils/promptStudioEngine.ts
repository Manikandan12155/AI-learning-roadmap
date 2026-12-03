export type IssueCategory = "prompt" | "context";
export type IssueSeverity = "Essential" | "Optional";

export interface ReviewIssue {
  id: string;
  category: IssueCategory;
  severity: IssueSeverity;
  title: string;
  affectedText?: string;
  whyItMatters: string;
  concreteFix: string;
  /** If provided, Preview fix / Apply can show a before/after diff and apply it */
  proposedPrompt?: string;
  proposedContext?: string;
  /** If a fact is missing, ask a targeted question instead of inventing an answer */
  missingFactQuestion?: string;
  missingFactPlaceholder?: string;
  missingFactTarget?: "prompt" | "context";
}

export interface CopyReadyVersion {
  id: "quick" | "structured" | "with_context";
  label: "Quick" | "Structured" | "With Context";
  whenItFits: string;
  prompt: string;
}

export interface StudioReviewResult {
  requestId: string;
  draftSnapshot: string;
  contextSnapshot: string;
  promptScore: number; // 0-10
  promptRationale: string;
  contextScore: number | null; // null when "Not needed"
  contextStatus: "scored" | "not_needed";
  contextRationale: string;
  issues: ReviewIssue[]; // max 3
  versions: CopyReadyVersion[];
  evaluatedAt: number;
  /** Skill tags that scored well in this review */
  strengths: string[];
}

export interface LiveHint {
  id: string;
  type: "empty" | "placeholder" | "missing_attachment" | "info";
  message: string;
}

export interface PracticeExercise {
  id: string;
  focusTag: string;
  title: string;
  description: string;
  initialPrompt: string;
  initialContext: string;
  workedExamplePrompt: string;
  workedExampleContext: string;
  workedExampleExplanation: string;
}

export const PRACTICE_EXERCISES: PracticeExercise[] = [
  {
    id: "ambiguous-goal",
    focusTag: "unclear_goal",
    title: "Ambiguous Goal: Slow React Page",
    description:
      "Turn a vague complaint into a specific, measurable symptom and ask for targeted diagnostic steps.",
    initialPrompt: "Fix my React page. It is slow.",
    initialContext: "",
    workedExamplePrompt:
      "Typing in the search box lags when the table has 2,000 rows. Identify the likely rendering bottleneck and suggest 2 concrete optimizations (e.g., debouncing or virtualization) with a brief code example.",
    workedExampleContext:
      "Component: SearchableTable.tsx\nState: filterText updates on every keystroke and filters 2,000 items inline during render.",
    workedExampleExplanation:
      "Replaces 'It is slow' with the exact user action (typing in search box) and scale (2,000 rows), specifies the desired output (2 optimizations + code example), and supplies component context.",
  },
  {
    id: "missing-context",
    focusTag: "missing_evidence",
    title: "Missing Context: API Error",
    description:
      "Supply the actual error log and environment details instead of asking the AI to guess.",
    initialPrompt: "My fetch call is failing with an error. Why?",
    initialContext: "",
    workedExamplePrompt:
      "Diagnose why this fetch request fails in the browser and provide the minimal fix.",
    workedExampleContext:
      "Error: TypeError: Failed to fetch\nEndpoint: POST https://api.example.com/v1/items\nBrowser console: CORS policy: No 'Access-Control-Allow-Origin' header is present.",
    workedExampleExplanation:
      "Separates the instruction (diagnose + minimal fix) from the evidence (exact error, endpoint, and CORS console message) so the response is grounded in real data.",
  },
  {
    id: "vague-output",
    focusTag: "missing_output_format",
    title: "Vague Output: Code Review",
    description:
      "Define the exact format, audience, and constraints for the response.",
    initialPrompt: "Review this function and make it better.",
    initialContext:
      "function sum(arr) { let s = 0; for (let i = 0; i < arr.length; i++) s += arr[i]; return s; }",
    workedExamplePrompt:
      "Review this JavaScript function for readability and edge-case safety. Return: 1) up to 3 bulleted issues, and 2) a concise TypeScript rewrite that handles empty arrays.",
    workedExampleContext:
      "function sum(arr) { let s = 0; for (let i = 0; i < arr.length; i++) s += arr[i]; return s; }",
    workedExampleExplanation:
      "Specifies review criteria (readability, edge-case safety), exact output structure (3 bullets + TS rewrite), and a concrete constraint (handle empty arrays).",
  },
];

/**
 * Lightweight local checks run while typing (after a short debounce).
 */
export function runLiveChecks(prompt: string, context: string): LiveHint[] {
  const hints: LiveHint[] = [];
  const trimmedPrompt = prompt.trim();
  const trimmedContext = context.trim();

  if (!trimmedPrompt) {
    hints.push({
      id: "empty-draft",
      type: "empty",
      message: "Draft is empty. Write a prompt or pick a Practice exercise to begin.",
    });
    return hints;
  }

  // Check unfilled placeholders like [insert code], {{topic}}, <your_error>
  const placeholderMatches = trimmedPrompt.match(/(\[[^\]]{2,40}\]|\{\{[^}]{2,40}\}\}|<[a-zA-Z_][a-zA-Z0-9_\s-]{1,30}>)/g);
  if (placeholderMatches && placeholderMatches.length > 0) {
    hints.push({
      id: "unfilled-placeholders",
      type: "placeholder",
      message: `Unfilled placeholder detected: ${placeholderMatches.slice(0, 2).join(", ")}. Replace it with real details before reviewing.`,
    });
  }

  // Check referenced attachments/logs/code that aren't in context
  const referencesExternal =
    /\b(attached|attachment|screenshot|see below|see above|this file|this log|the error above|following code|paste[d]? below)\b/i.test(
      trimmedPrompt
    );
  if (referencesExternal && !trimmedContext) {
    hints.push({
      id: "missing-attachment",
      type: "missing_attachment",
      message:
        "Your prompt references an attachment, file, or log, but the Context box is empty. Paste it in Context so it can be evaluated.",
    });
  }

  return hints;
}

function isSelfContainedTask(prompt: string, context: string): boolean {
  if (context.trim().length > 0) return false;
  const lower = prompt.toLowerCase();
  const needsExternalEvidence =
    /\b(fix|debug|error|bug|slow|lag|crash|fail|exception|stack|trace|optimize|refactor|review|my code|my react|my app|my page|this function|this component|api|database|query|log)\b/i.test(
      lower
    );
  return !needsExternalEvidence;
}

export function validateReviewResult(result: unknown): result is StudioReviewResult {
  if (!result || typeof result !== "object") return false;
  const r = result as StudioReviewResult;
  if (typeof r.requestId !== "string" || typeof r.promptScore !== "number") return false;
  if (r.contextStatus !== "scored" && r.contextStatus !== "not_needed") return false;
  if (!Array.isArray(r.issues) || r.issues.length > 3) return false;
  if (!Array.isArray(r.versions)) return false;
  return true;
}

/**
 * Deterministic algorithmic Prompt & Context Engineering analyzer.
 * No external API key required.
 */
export function analyzePromptAndContext(
  rawPrompt: string,
  rawContext: string,
  requestId: string
): StudioReviewResult {
  const prompt = rawPrompt.trim();
  const context = rawContext.trim();
  const lower = prompt.toLowerCase();

  if (!prompt) {
    throw new Error("Cannot review an empty prompt.");
  }

  const issues: ReviewIssue[] = [];
  const strengths: string[] = [];

  // --- 1. Prompt Engineering Analysis ---
  let promptScore = 4;

  // Check for clear action/goal
  const hasActionVerb =
    /\b(explain|summarize|list|compare|write|create|generate|refactor|diagnose|identify|review|convert|design|implement|fix|optimize|analyze)\b/i.test(
      lower
    );
  if (hasActionVerb) {
    promptScore += 1;
    strengths.push("clear_action");
  }

  // Check for vague symptom / ambiguous goal (e.g., "It is slow", "doesn't work", "fix it")
  const vagueSymptomMatch = prompt.match(
    /\b(it is slow|is slow|doesn't work|not working|broken|fix my [a-z\s]+|make it better|help me)\b/i
  );
  const hasSpecificSymptom =
    /\b(typing|clicks?|scroll|render|2,000|rows|ms|seconds|timeout|404|500|cors|typeerror|when |after )\b/i.test(
      lower
    );

  if (vagueSymptomMatch && !hasSpecificSymptom) {
    issues.push({
      id: "unclear_goal",
      category: "prompt",
      severity: "Essential",
      title: "Unclear goal or symptom",
      affectedText: vagueSymptomMatch[0],
      whyItMatters:
        "Vague descriptions like 'slow' or 'broken' force guesswork instead of targeting the real bottleneck.",
      concreteFix:
        "State the exact user action, condition, or observable symptom (what happens, when, and at what scale).",
      missingFactQuestion: "What specific action feels slow or broken, and when does it happen?",
      missingFactPlaceholder: "e.g., Typing in the search box lags when the table has 2,000 rows.",
      missingFactTarget: "prompt",
    });
  } else if (hasSpecificSymptom || prompt.split(/\s+/).length >= 8) {
    promptScore += 2;
    strengths.push("specific_symptom");
  }

  // Check for output format / structure requirements
  const hasOutputSpec =
    /\b(bullet|list|table|json|markdown|steps|concise|brief|example|code|diff|compare|1\)|2\)|format)\b/i.test(
      lower
    );
  if (hasOutputSpec) {
    promptScore += 1.5;
    strengths.push("output_format");
  } else {
    const proposedWithFormat = `${prompt.replace(/[.!?]*$/, "")}. Return a concise, step-by-step response with concrete examples.`;
    issues.push({
      id: "missing_output_format",
      category: "prompt",
      severity: "Optional",
      title: "No output format specified",
      whyItMatters:
        "Without format guidance, responses may be overly long or miss the structure you need.",
      concreteFix: "Specify the desired format (e.g., bulleted list, 2 options, or code diff).",
      proposedPrompt: proposedWithFormat,
    });
  }

  // Check for constraints / scope
  const hasConstraints =
    /\b(without|only|under|max|limit|minimal|keep|preserve|typescript|react|no external|budget)\b/i.test(
      lower
    );
  if (hasConstraints) {
    promptScore += 1.5;
    strengths.push("constraints");
  }

  promptScore = Math.min(10, Math.max(1, Math.round(promptScore * 10) / 10));

  // --- 2. Context Engineering Analysis ---
  const selfContained = isSelfContainedTask(prompt, context);
  let contextScore: number | null = null;
  let contextStatus: "scored" | "not_needed" = "not_needed";
  let contextRationale =
    "Task is self-contained; external logs, code, or data are not required.";

  if (!selfContained) {
    contextStatus = "scored";
    let cScore = 2;

    const needsDiagnosticEvidence =
      /\b(fix|debug|error|slow|lag|crash|fail|react|component|page|function|api|query)\b/i.test(
        lower
      );

    if (!context) {
      cScore = 1;
      contextRationale =
        "No supporting code, error logs, or environment details were provided.";
      issues.unshift({
        id: "missing_evidence",
        category: "context",
        severity: "Essential",
        title: "Missing diagnostic evidence",
        whyItMatters:
          "Without the relevant code, error log, or reproduction data, any fix is only a guess.",
        concreteFix:
          "Paste the relevant component code, error message, or data sample into the Context panel.",
        missingFactQuestion:
          "Paste the relevant component code, error log, or reproduction details:",
        missingFactPlaceholder: "e.g., Component code or profiler/error output",
        missingFactTarget: "context",
      });
    } else {
      cScore += 4;
      const hasCodeOrLog =
        /(\n|function |const |import |error:|typeerror|exception|stack|http|status|\{|\}|=>)/i.test(
          context
        );
      if (hasCodeOrLog) {
        cScore += 3;
        strengths.push("diagnostic_evidence");
      }
      if (context.length >= 40) {
        cScore += 1;
      }
      contextScore = Math.min(10, Math.round(cScore * 10) / 10);
      contextRationale = hasCodeOrLog
        ? "Includes concrete code or diagnostic evidence that grounds the analysis."
        : "Context is present, though adding exact code snippets or logs would improve precision.";
    }

    if (contextScore === null) {
      contextScore = cScore;
    }
  }

  // Cap at 3 actionable issues, prioritizing Essential first
  const sortedIssues = issues
    .sort((a, b) => (a.severity === b.severity ? 0 : a.severity === "Essential" ? -1 : 1))
    .slice(0, 3);

  const promptRationale =
    promptScore >= 8
      ? "Clear goal, specific details, and well-defined expectations."
      : promptScore >= 5.5
      ? "Understandable intent, but tightening the symptom or output format will improve results."
      : "Too broad or ambiguous; clarify the exact symptom and desired output.";

  // --- 3. Copy-Ready Versions ---
  const cleanBase = prompt.replace(/[.!?]*$/, "");
  const versions: CopyReadyVersion[] = [
    {
      id: "quick",
      label: "Quick",
      whenItFits: "Best for fast, everyday queries when you just need a direct answer.",
      prompt: `${cleanBase}. Be concise and focus on the most likely cause and fix.`,
    },
    {
      id: "structured",
      label: "Structured",
      whenItFits: "Best when you want organized sections, clear trade-offs, and actionable steps.",
      prompt: `Task: ${cleanBase}.\n\nOutput requirements:\n- State the root cause or key insight first\n- Provide 2-3 concrete, prioritized steps\n- Keep the explanation concise`,
    },
    {
      id: "with_context",
      label: "With Context",
      whenItFits: "Best when sharing code, logs, or constraints so the model stays grounded.",
      prompt: `Task: ${cleanBase}.\n\nContext:\n${
        context ? context : "[Paste relevant code, error logs, or constraints here]"
      }\n\nConstraints: Base your answer only on the provided context and state any assumptions.`,
    },
  ];

  return {
    requestId,
    draftSnapshot: rawPrompt,
    contextSnapshot: rawContext,
    promptScore,
    promptRationale,
    contextScore,
    contextStatus,
    contextRationale,
    issues: sortedIssues,
    versions,
    evaluatedAt: Date.now(),
    strengths,
  };
}

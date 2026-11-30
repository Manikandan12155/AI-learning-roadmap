import { useEffect, useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { BookOpen, FileText, X } from "lucide-react";

interface AINotesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface NoteEntry {
  id: string;
  fileName: string;
  title: string;
  content: string;
}

const rawNoteModules = import.meta.glob("../../ai-learning-notes/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

function formatTabTitle(fileName: string): string {
  const withoutExt = fileName.replace(/\.md$/i, "");
  const parts = withoutExt.split("-");
  const num = parts[0];
  const rest = parts
    .slice(1)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
  return `${num} · ${rest}`;
}

export function AINotesModal({ isOpen, onClose }: AINotesModalProps) {
  const notes: NoteEntry[] = useMemo(() => {
    return Object.entries(rawNoteModules)
      .map(([path, content]) => {
        const fileName = path.split("/").pop() || path;
        return {
          id: fileName,
          fileName,
          title: formatTabTitle(fileName),
          content,
        };
      })
      .sort((a, b) => a.fileName.localeCompare(b.fileName));
  }, []);

  const [activeId, setActiveId] = useState<string>(() => notes[0]?.id ?? "");

  useEffect(() => {
    if (!activeId && notes.length > 0) {
      setActiveId(notes[0].id);
    }
  }, [activeId, notes]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (
        (e.ctrlKey || e.metaKey) &&
        ["c", "x", "s", "p", "u"].includes(e.key.toLowerCase())
      ) {
        e.preventDefault();
      }
      if (e.key === "PrintScreen") {
        e.preventDefault();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const activeNote = notes.find((n) => n.id === activeId) ?? notes[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-3 sm:p-6 select-none"
      onClick={onClose}
      onContextMenu={(e) => e.preventDefault()}
      onCopy={(e) => e.preventDefault()}
      onCut={(e) => e.preventDefault()}
    >
      <div
        className="relative w-full max-w-6xl h-[85vh] rounded-2xl border border-border bg-surface shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-border bg-surface-2/60 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-primary/15 border border-primary/30 grid place-items-center text-primary">
              <BookOpen className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-foreground">
                AI Learning Notes
              </h2>
              <p className="text-xs text-muted-foreground">
                {notes.length} guides · Beginner to Production AI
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

        {/* Body: Left Tabs + Right Markdown Content */}
        <div className="flex-1 min-h-0 flex flex-col md:flex-row">
          {/* Left Sidebar (Ordered File Tabs) */}
          <aside className="w-full md:w-72 border-b md:border-b-0 md:border-r border-border bg-surface-2/30 overflow-x-auto md:overflow-y-auto shrink-0">
            <div className="flex md:flex-col gap-1 p-2.5">
              {notes.map((note) => {
                const isActive = note.id === activeNote?.id;
                return (
                  <button
                    key={note.id}
                    onClick={() => setActiveId(note.id)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg text-left text-xs sm:text-sm transition-all shrink-0 md:shrink ${
                      isActive
                        ? "bg-primary/15 text-primary border border-primary/30 font-semibold shadow-sm"
                        : "text-muted-foreground hover:text-foreground hover:bg-surface-2 border border-transparent"
                    }`}
                  >
                    <FileText className="h-3.5 w-3.5 shrink-0 opacity-75" />
                    <span className="truncate">{note.title}</span>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Right Content Area */}
          <main className="flex-1 min-w-0 overflow-y-auto p-5 sm:p-8">
            {activeNote ? (
              <article className="max-w-3xl mx-auto text-sm sm:text-base text-foreground leading-relaxed space-y-4">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    h1: ({ children }) => (
                      <h1 className="text-xl sm:text-2xl font-bold text-foreground border-b border-border pb-2 mb-4">
                        {children}
                      </h1>
                    ),
                    h2: ({ children }) => (
                      <h2 className="text-lg sm:text-xl font-semibold text-foreground mt-6 mb-2">
                        {children}
                      </h2>
                    ),
                    h3: ({ children }) => (
                      <h3 className="text-base sm:text-lg font-semibold text-primary mt-4 mb-1.5">
                        {children}
                      </h3>
                    ),
                    p: ({ children }) => (
                      <p className="text-foreground/90 leading-relaxed">{children}</p>
                    ),
                    ul: ({ children }) => (
                      <ul className="list-disc pl-5 space-y-1.5 text-foreground/90">
                        {children}
                      </ul>
                    ),
                    ol: ({ children }) => (
                      <ol className="list-decimal pl-5 space-y-1.5 text-foreground/90">
                        {children}
                      </ol>
                    ),
                    li: ({ children }) => <li className="leading-relaxed">{children}</li>,
                    code: ({ children, className }) => {
                      const isBlock = Boolean(className);
                      if (isBlock) {
                        return (
                          <code className="block bg-surface-2 border border-border rounded-lg p-3 text-xs sm:text-sm font-mono overflow-x-auto text-foreground">
                            {children}
                          </code>
                        );
                      }
                      return (
                        <code className="px-1.5 py-0.5 rounded bg-surface-2 border border-border text-xs font-mono text-primary">
                          {children}
                        </code>
                      );
                    },
                    blockquote: ({ children }) => (
                      <blockquote className="border-l-4 border-primary/50 pl-4 italic text-muted-foreground my-3">
                        {children}
                      </blockquote>
                    ),
                    hr: () => <hr className="border-border my-5" />,
                    table: ({ children }) => (
                      <div className="overflow-x-auto my-4">
                        <table className="w-full border-collapse border border-border text-xs sm:text-sm">
                          {children}
                        </table>
                      </div>
                    ),
                    th: ({ children }) => (
                      <th className="border border-border bg-surface-2 px-3 py-2 text-left font-semibold">
                        {children}
                      </th>
                    ),
                    td: ({ children }) => (
                      <td className="border border-border px-3 py-2">{children}</td>
                    ),
                  }}
                >
                  {activeNote.content}
                </ReactMarkdown>
              </article>
            ) : (
              <div className="h-full grid place-items-center text-muted-foreground text-sm">
                No notes found.
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}


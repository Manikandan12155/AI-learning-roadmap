import { useEffect, useMemo, useState } from "react";
import { Terminal, X, ExternalLink, Star, RefreshCw, Search, Sparkles } from "lucide-react";

interface AIIDEItem {
  id: string;
  name: string;
  description: string;
  url: string;
  stars?: number;
  source: string;
}

interface AIIDEsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AIIDEsModal({ isOpen, onClose }: AIIDEsModalProps) {
  const [ides, setIdes] = useState<AIIDEItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedLetter, setSelectedLetter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState<"all" | "opensource" | "wiki">("all");
  const [search, setSearch] = useState("");

  async function loadIDEs() {
    setLoading(true);
    try {
      const results: AIIDEItem[] = [];

      // 1. Wikipedia List of IDEs (extract only bullet-list IDE entries)
      const wikiRes = await fetch(
        "https://en.wikipedia.org/w/api.php?action=parse&page=List_of_integrated_development_environments&prop=text&format=json&origin=*"
      );
      if (wikiRes.ok) {
        const wikiData = await wikiRes.json();
        const html = wikiData?.parse?.text?.["*"] || "";
        const doc = new DOMParser().parseFromString(html, "text/html");
        doc.querySelectorAll(".mw-parser-output ul > li > a:first-child").forEach((a, idx) => {
          const title = (a.textContent || "").trim();
          const href = a.getAttribute("href") || "";
          if (
            title &&
            href.startsWith("/wiki/") &&
            !results.some((r) => r.name.toLowerCase() === title.toLowerCase())
          ) {
            results.push({
              id: `wiki-${idx}-${title}`,
              name: title,
              description: "Listed on Wikipedia's List of Integrated Development Environments.",
              url: `https://en.wikipedia.org${href}`,
              source: "Wikipedia",
            });
          }
        });
      }

      // 2. Live GitHub Search API (open-source AI IDEs & code editors)
      const ghRes = await fetch(
        "https://api.github.com/search/repositories?q=ai+ide+OR+ai+code+editor+OR+ai+coding+assistant&sort=stars&per_page=40"
      );
      if (ghRes.ok) {
        const ghData = await ghRes.json();
        (ghData.items || []).forEach((r: any) => {
          results.push({
            id: `gh-${r.id}`,
            name: r.name,
            description: r.description || "AI-powered coding assistant / IDE",
            url: r.html_url,
            stars: r.stargazers_count,
            source: r.owner?.login || "GitHub",
          });
        });
      }

      setIdes(results.sort((a, b) => a.name.localeCompare(b.name)));
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (isOpen && ides.length === 0) {
      loadIDEs();
    }
  }, [isOpen]);

  const letters = useMemo(() => {
    const set = new Set<string>();
    ides.forEach((i) => {
      const ch = i.name.charAt(0).toUpperCase();
      if (/[A-Z]/.test(ch)) set.add(ch);
    });
    return ["ALL", ...Array.from(set).sort()];
  }, [ides]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ides.filter((i) => {
      if (categoryFilter === "opensource" && i.source === "Wikipedia") return false;
      if (categoryFilter === "wiki" && i.source !== "Wikipedia") return false;
      if (q) return i.name.toLowerCase().includes(q) || i.description.toLowerCase().includes(q);
      if (selectedLetter !== "ALL") return i.name.charAt(0).toUpperCase() === selectedLetter;
      return true;
    });
  }, [ides, search, selectedLetter, categoryFilter]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
      <div className="w-full max-w-6xl h-[86vh] flex flex-col rounded-3xl border border-cyan-500/25 bg-[#090d12] shadow-2xl overflow-hidden text-slate-100">
        {/* Top Hero Bar */}
        <div className="border-b border-white/10 bg-gradient-to-r from-[#0d1520] via-[#091218] to-[#0d1917] px-6 py-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-2xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center text-cyan-400">
                <Terminal className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  AI IDEs &amp; Code Editors
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-400/30">
                    {filtered.length} tools
                  </span>
                </h2>
                <p className="text-xs text-slate-400">Live directory from GitHub &amp; Wikipedia</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search IDEs (e.g. Antigravity)..."
                  className="h-9 w-56 pl-8 pr-3 rounded-xl border border-white/10 bg-white/5 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-400"
                />
              </div>
              <button
                onClick={loadIDEs}
                disabled={loading}
                className="h-9 w-9 rounded-xl border border-white/10 bg-white/5 grid place-items-center text-slate-300 hover:text-white transition"
                title="Refresh"
              >
                <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin text-cyan-400" : ""}`} />
              </button>
              <button
                onClick={onClose}
                className="h-9 w-9 rounded-xl border border-white/10 bg-white/5 grid place-items-center text-slate-300 hover:text-white transition"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Category & A-Z Pills */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {(["all", "opensource", "wiki"] as const).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3 py-1 rounded-xl text-[11px] font-semibold transition ${
                    categoryFilter === cat
                      ? "bg-cyan-400 text-slate-950"
                      : "bg-white/5 text-slate-400 hover:text-white hover:bg-white/10"
                  }`}
                >
                  {cat === "all" ? "All" : cat === "opensource" ? "Free / Open Source" : "Wikipedia"}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 overflow-x-auto max-w-full pb-1">
              {letters.map((l) => (
                <button
                  key={l}
                  onClick={() => {
                    setSelectedLetter(l);
                    setSearch("");
                  }}
                  className={`px-2 py-0.5 rounded-lg text-[10px] font-bold transition shrink-0 ${
                    selectedLetter === l && !search
                      ? "bg-white text-slate-950"
                      : "text-slate-400 hover:text-white hover:bg-white/10"
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Bento Card Grid */}
        <div className="flex-1 overflow-y-auto p-6">
          {loading && filtered.length === 0 ? (
            <div className="py-16 text-center text-sm text-slate-400">
              Loading AI IDEs &amp; Code Editors...
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((item) => (
                <a
                  key={item.id}
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-[#111822] p-4 hover:border-cyan-400/50 hover:bg-[#15202e] transition-all shadow-md"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                        <Sparkles className="h-2.5 w-2.5" />
                        {item.source}
                      </span>
                      {typeof item.stars === "number" && (
                        <span className="text-[11px] font-medium text-amber-300 inline-flex items-center gap-1">
                          <Star className="h-3 w-3 fill-amber-300" />
                          {item.stars.toLocaleString()}
                        </span>
                      )}
                    </div>

                    <h3 className="text-sm font-bold text-white group-hover:text-cyan-300 transition truncate">
                      {item.name}
                    </h3>

                    <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-[11px] font-semibold text-slate-300 group-hover:text-cyan-300">
                    <span>Open {item.name}</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </div>
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState } from "react";
import { Newspaper, ExternalLink, X, RefreshCw } from "lucide-react";

interface NewsItem {
  id: string;
  title: string;
  url: string;
  source: string;
  publishedAt: string;
  points?: number;
}

interface AINewsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AINewsModal({ isOpen, onClose }: AINewsModalProps) {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadNews() {
    setLoading(true);
    setError(null);
    try {
      // 1. Try local daily-curated ai_news.json first
      const localRes = await fetch("/ai_news.json").catch(() => null);
      if (localRes && localRes.ok) {
        const localData = await localRes.json();
        if (Array.isArray(localData?.items) && localData.items.length > 0) {
          setNews(localData.items);
          setLoading(false);
          return;
        }
      }

      // 2. Live fallback: HackerNews Algolia API (CORS-friendly, real-time AI stories)
      const hnRes = await fetch(
        "https://hn.algolia.com/api/v1/search_by_date?query=AI%20OR%20LLM%20OR%20OpenAI%20OR%20Gemini&tags=story&hitsPerPage=15"
      );
      if (!hnRes.ok) throw new Error("Failed to fetch live AI news");
      const hnData = await hnRes.json();
      const mapped: NewsItem[] = (hnData.hits || [])
        .filter((h: any) => h.title && (h.url || h.objectID))
        .map((h: any) => ({
          id: String(h.objectID),
          title: h.title,
          url: h.url || `https://news.ycombinator.com/item?id=${h.objectID}`,
          source: h.url ? new URL(h.url).hostname.replace(/^www\./, "") : "news.ycombinator.com",
          publishedAt: h.created_at,
          points: h.points || 0,
        }));
      setNews(mapped);
    } catch (err: any) {
      setError(err?.message || "Could not load AI news right now.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (isOpen) {
      loadNews();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-2xl max-h-[85vh] flex flex-col rounded-2xl border border-border bg-card shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Newspaper className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-foreground">Live AI News</h2>
              <p className="text-xs text-muted-foreground">
                Real-time AI, LLM &amp; tech updates
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={loadNews}
              disabled={loading}
              className="p-2 rounded-lg border border-border text-muted-foreground hover:text-foreground transition disabled:opacity-50"
              title="Refresh news"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-lg border border-border text-muted-foreground hover:text-foreground transition"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {loading && news.length === 0 && (
            <div className="py-12 text-center text-sm text-muted-foreground">
              Fetching latest AI news...
            </div>
          )}
          {error && (
            <div className="rounded-xl border border-red-500/30 bg-red-950/30 p-4 text-xs text-red-300">
              {error}
            </div>
          )}
          {!loading && !error && news.length === 0 && (
            <div className="py-12 text-center text-sm text-muted-foreground">
              No news found right now. Try refreshing!
            </div>
          )}
          {news.map((item) => (
            <a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noreferrer"
              className="block rounded-xl border border-border bg-muted/30 p-3.5 hover:border-cyan-500/40 hover:bg-muted/60 transition group"
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-sm font-semibold text-foreground group-hover:text-cyan-400 transition line-clamp-2">
                  {item.title}
                </h3>
                <ExternalLink className="h-4 w-4 shrink-0 text-muted-foreground group-hover:text-cyan-400 mt-0.5" />
              </div>
              <div className="mt-2 flex items-center gap-3 text-[11px] text-muted-foreground">
                <span className="font-medium text-cyan-400/90">{item.source}</span>
                <span>•</span>
                <span>
                  {new Date(item.publishedAt).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                  })}
                </span>
                {typeof item.points === "number" && item.points > 0 && (
                  <>
                    <span>•</span>
                    <span>{item.points} pts</span>
                  </>
                )}
              </div>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}


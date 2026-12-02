import { useEffect, useRef, useState } from "react";
import { Newspaper, ExternalLink, X, RefreshCw, Flame, Clock, Search } from "lucide-react";
import { supabase, isSupabaseConfigured } from "@/utils/supabaseClient";

interface NewsItem {
  id: string;
  title: string;
  url: string;
  source: string;
  authorAvatar?: string;
  coverImage?: string;
  publishedAt: string;
  points: number;
  readTime: number;
  tags: string[];
}

interface AINewsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const DEV_TOPICS = [
  { id: "ai", label: "For You (AI)", tag: "ai" },
  { id: "llm", label: "LLMs & Agents", tag: "llm" },
  { id: "machinelearning", label: "Machine Learning", tag: "machinelearning" },
  { id: "opensource", label: "Open Source", tag: "opensource" },
];

export function AINewsModal({ isOpen, onClose }: AINewsModalProps) {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTopic, setActiveTopic] = useState("ai");
  const [searchQuery, setSearchQuery] = useState("");
  const lastManualRefreshRef = useRef<number>(0);

  async function loadNews(topicId = activeTopic, forceRefresh = false) {
    if (forceRefresh) {
      const now = Date.now();
      if (now - lastManualRefreshRef.current < 5 * 60 * 1000) {
        return; // 5-minute cooldown on manual refresh to protect API quota
      }
      lastManualRefreshRef.current = now;
    }
    setLoading(true);
    setError(null);
    const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes shared cache across all users

    if (!forceRefresh && isSupabaseConfigured) {
      try {
        const { data } = await supabase
          .from("ai_news_cache")
          .select("items, updated_at")
          .eq("topic_id", topicId)
          .maybeSingle();

        if (
          data?.updated_at &&
          Date.now() - new Date(data.updated_at).getTime() < CACHE_TTL_MS &&
          Array.isArray(data.items) &&
          data.items.length > 0
        ) {
          setNews(data.items);
          setLoading(false);
          return;
        }
      } catch {
        // Fallback to live fetch if table not created yet
      }
    }

    try {
      const topicObj = DEV_TOPICS.find((t) => t.id === topicId) || DEV_TOPICS[0];
      const gnewsKey = import.meta.env.VITE_GNEWS_API_KEY;
      const newsdataKey = import.meta.env.VITE_NEWSDATA_API_KEY;
      const guardianKey = import.meta.env.VITE_GUARDIAN_API_KEY;

      const requests: Promise<NewsItem[]>[] = [];

      // 1. Dev.to (always active, no key needed, last 90 days)
      requests.push(
        fetch(`https://dev.to/api/articles?tag=${encodeURIComponent(topicObj.tag)}&top=90&per_page=24`)
          .then((r) => (r.ok ? r.json() : []))
          .then((data) =>
            (Array.isArray(data) ? data : [])
              .filter((a: any) => a.title && a.url)
              .map((a: any) => ({
                id: `devto-${a.id}`,
                title: a.title,
                url: a.url,
                source: a.user?.name || "dev.to",
                authorAvatar: a.user?.profile_image_90,
                coverImage: a.cover_image || a.social_image,
                publishedAt: a.published_at,
                points: a.public_reactions_count || 0,
                readTime: a.reading_time_minutes || 3,
                tags: Array.isArray(a.tag_list) ? a.tag_list.slice(0, 3) : [],
              }))
          )
          .catch(() => [])
      );

      // 2. GNews (if VITE_GNEWS_API_KEY is set)
      if (gnewsKey) {
        requests.push(
          fetch(
            `https://gnews.io/api/v4/search?q=${encodeURIComponent(topicObj.tag === "ai" ? "artificial intelligence" : topicObj.tag)}&lang=en&max=10&apikey=${gnewsKey}`
          )
            .then((r) => (r.ok ? r.json() : null))
            .then((data) =>
              (data?.articles || []).map((a: any, idx: number) => ({
                id: `gnews-${idx}-${a.url}`,
                title: a.title,
                url: a.url,
                source: a.source?.name || "GNews",
                coverImage: a.image,
                publishedAt: a.publishedAt,
                points: 0,
                readTime: 3,
                tags: ["breaking", topicObj.tag],
              }))
            )
            .catch(() => [])
        );
      }

      // 3. NewsData.io (if VITE_NEWSDATA_API_KEY is set)
      if (newsdataKey) {
        requests.push(
          fetch(
            `https://newsdata.io/api/1/news?apikey=${newsdataKey}&q=${encodeURIComponent(topicObj.tag === "ai" ? "AI" : topicObj.tag)}&category=technology&language=en`
          )
            .then((r) => (r.ok ? r.json() : null))
            .then((data) =>
              (data?.results || []).slice(0, 10).map((a: any) => ({
                id: `newsdata-${a.article_id || a.link}`,
                title: a.title,
                url: a.link,
                source: a.source_id || "NewsData",
                coverImage: a.image_url,
                publishedAt: a.pubDate,
                points: 0,
                readTime: 3,
                tags: ["news", topicObj.tag],
              }))
            )
            .catch(() => [])
        );
      }

      // 4. The Guardian (if VITE_GUARDIAN_API_KEY is set)
      if (guardianKey) {
        requests.push(
          fetch(
            `https://content.guardianapis.com/search?q=${encodeURIComponent(topicObj.tag === "ai" ? "artificial intelligence" : topicObj.tag)}&section=technology&show-fields=thumbnail&page-size=10&api-key=${guardianKey}`
          )
            .then((r) => (r.ok ? r.json() : null))
            .then((data) =>
              (data?.response?.results || []).map((a: any) => ({
                id: `guardian-${a.id}`,
                title: a.webTitle,
                url: a.webUrl,
                source: "The Guardian",
                coverImage: a.fields?.thumbnail,
                publishedAt: a.webPublicationDate,
                points: 0,
                readTime: 4,
                tags: ["guardian", topicObj.tag],
              }))
            )
            .catch(() => [])
        );
      }

      const threeMonthsAgoMs = Date.now() - 90 * 24 * 60 * 60 * 1000;
      const results = await Promise.all(requests);
      const seenUrls = new Set<string>();
      const seenTitles = new Set<string>();
      const merged = results
        .flat()
        .filter((item) => {
          if (new Date(item.publishedAt).getTime() < threeMonthsAgoMs) return false;
          const normUrl = item.url.split("?")[0].toLowerCase();
          const normTitle = item.title.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 60);
          if (seenUrls.has(normUrl) || seenTitles.has(normTitle)) return false;
          seenUrls.add(normUrl);
          seenTitles.add(normTitle);
          return true;
        })
        .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

      if (isSupabaseConfigured && merged.length > 0) {
        supabase
          .from("ai_news_cache")
          .upsert(
            {
              topic_id: topicId,
              items: merged,
              updated_at: new Date().toISOString(),
            },
            { onConflict: "topic_id" }
          )
          .then(() => {});
      }

      setNews(merged);
    } catch (err: any) {
      setError(err?.message || "Could not load AI news right now.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (isOpen) {
      loadNews(activeTopic);
    }
  }, [isOpen, activeTopic]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-6xl h-[86vh] flex flex-col rounded-2xl border border-emerald-500/20 bg-[#0b1014] shadow-2xl overflow-hidden text-slate-100">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-3.5 bg-[#0e1419]">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Newspaper className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                Dev &amp; AI Feed
                <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  Live
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Real-time AI &amp; developer articles from the last 30 days
              </p>
            </div>
          </div>

          {/* Topic Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {DEV_TOPICS.map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTopic(t.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                  activeTopic === t.id
                    ? "bg-white text-slate-950 shadow-sm"
                    : "bg-white/5 text-slate-400 hover:text-white hover:bg-white/10"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <div className="relative hidden sm:block">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search news..."
                className="h-8 w-40 pl-8 pr-3 rounded-xl border border-white/10 bg-white/5 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:border-emerald-400"
              />
            </div>
            <button
              onClick={() => loadNews(activeTopic, true)}
              disabled={loading}
              className="p-2 rounded-xl border border-white/10 bg-white/5 text-slate-300 hover:text-white transition disabled:opacity-50"
              title="Refresh feed"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl border border-white/10 bg-white/5 text-slate-300 hover:text-white transition"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* daily.dev style Card Grid */}
        <div className="flex-1 overflow-y-auto p-5">
          {loading && news.length === 0 && (
            <div className="py-16 text-center text-sm text-slate-400">
              Loading latest developer &amp; AI feed...
            </div>
          )}
          {error && (
            <div className="rounded-xl border border-red-500/30 bg-red-950/30 p-4 text-xs text-red-300">
              {error}
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {news
              .filter((item) => {
                const q = searchQuery.trim().toLowerCase();
                if (!q) return true;
                return (
                  item.title.toLowerCase().includes(q) ||
                  item.source.toLowerCase().includes(q) ||
                  item.tags.some((t) => t.toLowerCase().includes(q))
                );
              })
              .map((item, idx) => {
              const isLatest = idx < 3 || Date.now() - new Date(item.publishedAt).getTime() < 48 * 60 * 60 * 1000;
              return (
              <a
                key={item.id}
                href={item.url}
                target="_blank"
                rel="noreferrer"
                className={`group flex flex-col justify-between rounded-2xl border p-4 transition-all shadow-md ${
                  isLatest
                    ? "border-emerald-400/50 bg-[#132220] hover:border-emerald-300 shadow-[0_0_20px_rgba(16,185,129,0.12)]"
                    : "border-white/10 bg-[#141a20] hover:border-emerald-400/50 hover:bg-[#182028]"
                }`}
              >
                <div>
                  {/* Author + Date */}
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <div className="flex items-center gap-2 min-w-0">
                      {item.authorAvatar && (
                        <img
                          src={item.authorAvatar}
                          alt={item.source}
                          className="h-6 w-6 rounded-full object-cover border border-white/10 shrink-0"
                        />
                      )}
                      <span className="text-xs font-medium text-slate-300 truncate">
                        {item.source}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-500 shrink-0 inline-flex items-center gap-1.5">
                      {isLatest && (
                        <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 text-[9px] font-bold uppercase tracking-wider">
                          New
                        </span>
                      )}
                      <Clock className="h-3 w-3" />
                      {item.readTime}m
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="text-sm font-bold leading-snug text-white group-hover:text-emerald-300 transition line-clamp-2 mb-2.5">
                    {item.title}
                  </h3>

                  {/* Tags */}
                  {item.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {item.tags.map((tag) => (
                        <span
                          key={tag}
                          className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-white/5 text-slate-400 border border-white/5"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  {/* Real Cover Image */}
                  <div className="relative h-36 w-full rounded-xl overflow-hidden border border-white/10 bg-gradient-to-br from-emerald-950/60 via-[#0f1c22] to-cyan-950/40 flex items-center justify-center mb-3">
                    {item.coverImage ? (
                      <img
                        src={item.coverImage}
                        alt={item.title}
                        loading="lazy"
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <Newspaper className="h-6 w-6 text-emerald-400/50" />
                    )}
                  </div>

                  {/* Footer: Reactions + Date + Read */}
                  <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
                    <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
                      <Flame className="h-3.5 w-3.5" />
                      {item.points}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {new Date(item.publishedAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                      })}
                    </span>
                    <span className="inline-flex items-center gap-1 text-slate-300 group-hover:text-white font-medium">
                      Read <ExternalLink className="h-3 w-3" />
                    </span>
                  </div>
                </div>
              </a>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

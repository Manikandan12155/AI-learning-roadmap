import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import CobaltSprite from "@/components/originkit/ui/cobalt-sprite";
import {
  Rocket,
  Code2,
  Database,
  Sigma,
  Brain,
  Network,
  Languages,
  Sparkles,
  Bot,
  Layers,
  Cloud,
  Telescope,
  Trophy,
  Flag,
  ChevronDown,
  Check,
  Zap,
  RotateCcw,
  Search,
  Flame,
  Target,
  BookOpen,
  Copy,
  KeyRound,
  Sun,
  Moon,
  Newspaper,
  Mic,
  Wand2,
  Terminal,
  Lock,
  Settings,
  Award,
  Calendar,
  FlaskConical,
  Youtube,
  Globe,
  Cpu,
  ShieldAlert,
  MessageSquare,
  HelpCircle,
  Briefcase,
  Mail,
  Instagram,
  MessageCircle,
  Linkedin,
} from "lucide-react";
import { ROADMAP, TOTAL_TOPICS, type Level } from "@/data/roadmap";
import { getLabForTopic } from "@/data/labExperiments";
import { AIExplainPanel } from "@/components/AIExplainPanel";
import { AIKeysModal } from "@/components/AIKeysModal";
import { AINotesModal } from "@/components/AINotesModal";
import { AIRolesModal } from "@/components/AIRolesModal";
import heroCharacter from "@/assets/hero-character-tight.png";
import { AboutModal } from "@/components/AboutModal";
import { AuthModal } from "@/components/AuthModal";
import { SettingsModal } from "@/components/SettingsModal";
import { AILabModal } from "@/components/AILabModal";
import { ContentProtection } from "@/components/ContentProtection";
// import { LaunchCountdownModal } from "@/components/LaunchCountdownModal";
import { BattlePassJourney } from "@/components/BattlePassJourney";
import { StudyScheduleModal } from "@/components/StudyScheduleModal";
import { LeaderboardModal } from "@/components/LeaderboardModal";
import { LegalModal, type LegalDocType } from "@/components/LegalModal";
import { FeedbackModal } from "@/components/FeedbackModal";
import {
  GoogleCalendarIcon,
  LeaderboardTrophyIcon,
  SettingsGearIcon,
  AboutSparkleIcon,
} from "@/components/RealtimeNavIcons";
import {
  Icon3DLeaderboard,
  Icon3DCalendar,
  Icon3DAbout,
  Icon3DSettings,
  Icon3DAILab,
} from "@/components/Icons3D";
import { supabase, isSupabaseConfigured } from "@/utils/supabaseClient";
import { syncUserProgressToCloud, loadUserProgressFromCloud, syncSuspiciousActivityToCloud } from "@/utils/progressSync";
import { loadRoadmapFromDb } from "@/utils/roadmapDb";
import { AINewsModal } from "@/components/AINewsModal";
import { AIMockInterviewModal } from "@/components/AIMockInterviewModal";
import { PromptPlaygroundModal } from "@/components/PromptPlaygroundModal";
import { AIIDEsModal } from "@/components/AIIDEsModal";
import { AI_PROVIDERS } from "@/data/aiProviders";
import { AIRouterPipelines } from "@/components/AIRouterPipelines";
import heroImg from "@/assets/hero-neural.jpg";
import iconFoundation from "@/assets/icon-foundation.png";
import iconML from "@/assets/icon-ml.png";
import iconAgent from "@/assets/icon-agent.png";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Smart Canvas Grow — The Complete AI Engineering Roadmap" },
      {
        name: "description",
        content:
          "Smart Canvas Grow: A guided, level-by-level AI & ML learning platform. 300+ topics from Python basics to autonomous agents, RAG 2.0, LLMOps and enterprise AI system design.",
      },
      { property: "og:title", content: "Smart Canvas Grow — The Complete AI Engineering Roadmap" },
      {
        property: "og:description",
        content: "Track your journey from foundation to expert AI engineer across 14 industry-grade levels.",
      },
    ],
  }),
  component: HomePage,
});

const ICONS = {
  rocket: Rocket,
  code: Code2,
  database: Database,
  sigma: Sigma,
  brain: Brain,
  network: Network,
  languages: Languages,
  sparkles: Sparkles,
  bot: Bot,
  layers: Layers,
  cloud: Cloud,
  telescope: Telescope,
  trophy: Trophy,
  flag: Flag,
  book: BookOpen,
} as const;

type Filter = "all" | "pending" | "done" | "new" | "lab" | "abbrev";

const keyFor = (lIdx: number, section: string, topic: string) => `${lIdx}||${section}||${topic}`;

function HomePage() {
  const [state, setState] = useState<Record<string, boolean>>({});
  const [openLevels, setOpenLevels] = useState<Record<number, boolean>>({ 0: true });
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [isKeyModalOpen, setIsKeyModalOpen] = useState(false);
  const [isAboutModalOpen, setIsAboutModalOpen] = useState(false);
  const [isNotesModalOpen, setIsNotesModalOpen] = useState(false);
  const [isRolesModalOpen, setIsRolesModalOpen] = useState(false);
  const [activeContact, setActiveContact] = useState<
    "mail" | "instagram" | "whatsapp" | "linkedin" | null
  >("linkedin");
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isAILabModalOpen, setIsAILabModalOpen] = useState(false);
  const [activeLabTopic, setActiveLabTopic] = useState<string | null>(null);
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [isLeaderboardModalOpen, setIsLeaderboardModalOpen] = useState(false);
  const [isLegalModalOpen, setIsLegalModalOpen] = useState(false);
  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);
  const [legalDocType, setLegalDocType] = useState<LegalDocType>("terms");
  const [journeyTrack, setJourneyTrack] = useState<boolean>(true);
  const [authReason, setAuthReason] = useState<string | undefined>(undefined);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [hasApiKey, setHasApiKey] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  // Load journey track setting from localStorage (default: true)
  useEffect(() => {
    try {
      const storedTrack = localStorage.getItem("scg_journey_track");
      if (storedTrack !== null) {
        setJourneyTrack(storedTrack === "true");
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  const toggleJourneyTrack = () => {
    setJourneyTrack((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("scg_journey_track", String(next));
      } catch (e) {
        console.error(e);
      }
      return next;
    });
  };

  // Load user session on mount (Supabase Auth or Demo session)
  useEffect(() => {
    const syncUser = async () => {
      if (isSupabaseConfigured) {
        try {
          const { data } = await supabase.auth.getUser();
          if (data?.user) {
            setCurrentUser(data.user);
            // Auto-load and merge cloud progress for authenticated user
            const cloudProgress = await loadUserProgressFromCloud(data.user.id);
            if (cloudProgress) {
              setState((prev) => ({ ...prev, ...cloudProgress }));
            }
            return;
          }
        } catch (e) {
          console.error("Auth fetch error:", e);
        }
      }
      // Demo fallback check
      try {
        const demo = localStorage.getItem("scg_demo_user");
        if (demo) setCurrentUser(JSON.parse(demo));
      } catch (e) {
        console.error(e);
      }
    };

    syncUser();

    if (isSupabaseConfigured) {
      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange(async (_event, session) => {
        const user = session?.user ?? null;
        setCurrentUser(user);
        if (user) {
          const cloudProgress = await loadUserProgressFromCloud(user.id);
          if (cloudProgress) {
            setState((prev) => ({ ...prev, ...cloudProgress }));
          }
        }
      });
      return () => {
        subscription.unsubscribe();
      };
    }
  }, []);

  const handleSignOut = async () => {
    if (isSupabaseConfigured) {
      await supabase.auth.signOut();
    }
    localStorage.removeItem("scg_demo_user");
    setCurrentUser(null);
  };

  useEffect(() => {
    try {
      const storedTheme = (localStorage.getItem("scg_theme") as "dark" | "light") || "dark";
      setTheme(storedTheme);
      if (storedTheme === "light") {
        document.documentElement.classList.add("light");
      } else {
        document.documentElement.classList.remove("light");
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    try {
      localStorage.setItem("scg_theme", next);
      if (next === "light") {
        document.documentElement.classList.add("light");
      } else {
        document.documentElement.classList.remove("light");
      }
    } catch (e) {
      console.error(e);
    }
  };
  const [aiModalContext, setAiModalContext] = useState<{
    levelNumber: number;
    levelName: string;
    sectionName: string;
    topicName: string;
  } | null>(null);

  const [activeProviderName, setActiveProviderName] = useState<string | null>(null);

  const checkApiKey = () => {
    try {
      const anyWithKey = AI_PROVIDERS.find((p) => !!localStorage.getItem(p.keyStorageKey));
      if (anyWithKey) {
        setHasApiKey(true);
        setActiveProviderName(anyWithKey.name);
      } else {
        setHasApiKey(false);
        setActiveProviderName(null);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    checkApiKey();
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("neura_roadmap_v1");
      if (raw) setState(JSON.parse(raw));
    } catch (e) {
      console.error(e);
    }
  }, []);

  const [syncStatus, setSyncStatus] = useState<"synced" | "syncing" | "offline">("synced");
  const [roadmapData, setRoadmapData] = useState<Level[]>([]);

  useEffect(() => {
    loadRoadmapFromDb().then((levels) => {
      if (levels && levels.length > 0) setRoadmapData(levels);
    });
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("neura_roadmap_v1", JSON.stringify(state));

      // Auto-sync to Supabase Cloud whenever user toggles any topic
      if (currentUser?.id && isSupabaseConfigured) {
        setSyncStatus("syncing");
        const doneCount = Object.values(state).filter(Boolean).length;
        let tier = 0;
        if (doneCount >= 583) tier = 4;
        else if (doneCount >= 264) tier = 3;
        else if (doneCount >= 163) tier = 2;
        else if (doneCount >= 61) tier = 1;

        syncUserProgressToCloud(
          currentUser.id,
          {
            completedTopicsCount: doneCount,
            unlockedTier: tier,
            progressData: state,
          },
          {
            email: currentUser.email,
            full_name: currentUser.user_metadata?.full_name || currentUser.user_metadata?.name,
            avatar_url: currentUser.user_metadata?.avatar_url || currentUser.user_metadata?.picture,
          }
        ).then((ok) => setSyncStatus(ok ? "synced" : "offline"));
      }
    } catch (e) {
      console.error(e);
    }
  }, [state, currentUser]);

  const done = useMemo(() => Object.values(state).filter(Boolean).length, [state]);
  const pct = Math.round((done / TOTAL_TOPICS) * 100);

  const completedLevels = useMemo(
    () =>
      ROADMAP.filter((lvl, i) => {
        const total = lvl.sections.reduce((a, s) => a + s.topics.length, 0);
        const d = lvl.sections
          .flatMap((s) => s.topics.map((tp) => keyFor(i, s.name, tp.name)))
          .filter((k) => state[k]).length;
        return total > 0 && d === total;
      }).length,
    [state],
  );

  const [cooldownMessage, setCooldownMessage] = useState<string | null>(null);
  const [suspiciousAlert, setSuspiciousAlert] = useState<string | null>(null);

  type RoadmapUpdateItem = {
    id: string;
    levelIndex: number;
    sectionName: string;
    suggestedTopic: string;
    reason: string;
    sourceUrl?: string;
  };
  const [roadmapUpdates, setRoadmapUpdates] = useState<RoadmapUpdateItem[]>([]);
  const [lastCheckedAt, setLastCheckedAt] = useState<string | null>(null);
  const [appliedUpdateIds, setAppliedUpdateIds] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("ai_roadmap_applied_updates") || "[]");
    } catch {
      return [];
    }
  });
  const [activeUpdateModal, setActiveUpdateModal] = useState<RoadmapUpdateItem | null>(null);
  const [isNewsModalOpen, setIsNewsModalOpen] = useState(false);
  const [isMockInterviewOpen, setIsMockInterviewOpen] = useState(false);
  const [mockInterviewTopic, setMockInterviewTopic] = useState<string | null>(null);
  const [isPromptStudioOpen, setIsPromptStudioOpen] = useState(false);
  const [isIDEsModalOpen, setIsIDEsModalOpen] = useState(false);
  const [tourStep, setTourStep] = useState<number | null>(() => {
    try {
      return localStorage.getItem("scg_tour_done_v1") ? null : 0;
    } catch {
      return null;
    }
  });

  const TOUR_STEPS = [
    {
      target: "#roadmap-search-input",
      title: "1. Search & Study Roadmap",
      desc: "Search any of 583+ topics (Ctrl+K). Start with Foundation — each topic requires 10-min active study + Knowledge Check.",
    },
    {
      target: '[title="AI Prompt Studio"]',
      title: "2. AI Prompt Studio",
      desc: "Click here to score your prompts (/10) and get an enhanced Pro Prompt using any AI key.",
    },
    {
      target: '[title="Live AI News"]',
      title: "3. Live Dev & AI News",
      desc: "Click here for the latest 3-month AI & developer news from Dev.to, GNews, and NewsData.",
    },
    {
      target: '[title="AI Roles (A–Z)"]',
      title: "4. AI Roles Explorer",
      desc: "Explore A–Z AI career roles, salaries, and responsibilities.",
    },
  ];

  const [tourRect, setTourRect] = useState<{ top: number; left: number; width: number; height: number } | null>(null);

  useEffect(() => {
    if (tourStep === null || !TOUR_STEPS[tourStep]) {
      setTourRect(null);
      return;
    }
    const el = document.querySelector(TOUR_STEPS[tourStep].target) as HTMLElement | null;
    if (!el) {
      setTourRect(null);
      return;
    }
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    const updateRect = () => {
      const r = el.getBoundingClientRect();
      setTourRect({ top: r.top, left: r.left, width: r.width, height: r.height });
    };
    const t = setTimeout(updateRect, 250);
    window.addEventListener("resize", updateRect);
    return () => {
      clearTimeout(t);
      window.removeEventListener("resize", updateRect);
    };
  }, [tourStep]);

  function finishTour() {
    try {
      localStorage.setItem("scg_tour_done_v1", "1");
    } catch {}
    setTourStep(null);
  }
  const [quizGateTopicKey, setQuizGateTopicKey] = useState<string | null>(null);
  const [quizAnswer, setQuizAnswer] = useState("");
  const [studyVideoTopic, setStudyVideoTopic] = useState<string | null>(null);
  const [studyVideoIds, setStudyVideoIds] = useState<string[]>([]);
  const [studyVideoIndex, setStudyVideoIndex] = useState(0);
  const [studyVideoLoading, setStudyVideoLoading] = useState(false);
  const [studyVideoLang, setStudyVideoLang] = useState("Tamil");
  const [wikiTopic, setWikiTopic] = useState<string | null>(null);
  const [wikiData, setWikiData] = useState<{ title: string; extract: string; thumbnail?: string } | null>(null);
  const [wikiLoading, setWikiLoading] = useState(false);

  async function openInAppWiki(topicName: string) {
    if (!currentUser) {
      setAuthReason("Sign in with Google to read Wikipedia articles.");
      setIsAuthModalOpen(true);
      return;
    }
    setWikiTopic(topicName);
    setWikiData(null);
    setWikiLoading(true);
    try {
      const searchRes = await fetch(
        `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(topicName)}&format=json&origin=*`
      );
      const searchJson = await searchRes.json();
      const firstTitle = searchJson?.query?.search?.[0]?.title || topicName;
      const fullRes = await fetch(
        `https://en.wikipedia.org/w/api.php?action=query&prop=extracts|pageimages&explaintext=true&piprop=thumbnail&pithumbsize=800&titles=${encodeURIComponent(firstTitle)}&format=json&origin=*`
      );
      if (fullRes.ok) {
        const fullJson = await fullRes.json();
        const pages = fullJson?.query?.pages || {};
        const page: any = Object.values(pages)[0];
        setWikiData({
          title: page?.title || firstTitle,
          extract: page?.extract || "No article content available.",
          thumbnail: page?.thumbnail?.source,
        });
      }
    } catch {
      setWikiData({ title: topicName, extract: "Could not load Wikipedia summary right now." });
    } finally {
      setWikiLoading(false);
    }
  }
  const [worldLanguages, setWorldLanguages] = useState<string[]>(["Tamil", "English"]);

  useEffect(() => {
    fetch("https://restcountries.com/v3.1/all?fields=languages")
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        if (!Array.isArray(data)) return;
        const langSet = new Set<string>();
        data.forEach((c: any) => {
          if (c?.languages) {
            Object.values(c.languages).forEach((l: any) => {
              if (typeof l === "string" && l.trim()) langSet.add(l.trim());
            });
          }
        });
        langSet.delete("Tamil");
        langSet.delete("English");
        setWorldLanguages(["Tamil", "English", ...Array.from(langSet).sort()]);
      })
      .catch(() => {});
  }, []);

  const studyVideoId = studyVideoIds[studyVideoIndex] || null;

  async function openInAppStudyVideo(topicName: string, lang = studyVideoLang) {
    if (!currentUser) {
      setAuthReason("Sign in with Google to watch study videos.");
      setIsAuthModalOpen(true);
      return;
    }
    setStudyVideoTopic(topicName);
    setStudyVideoIds([]);
    setStudyVideoIndex(0);
    setStudyVideoLoading(true);
    try {
      const res = await fetch(`/api/yt-search?q=${encodeURIComponent(`${topicName} AI ML tutorial in ${lang}`)}`);
      const isJson = res.headers.get("content-type")?.includes("application/json");
      if (res.ok && isJson) {
        const data = await res.json();
        if (Array.isArray(data?.videoIds) && data.videoIds.length > 0) {
          setStudyVideoIds(data.videoIds);
        } else if (data?.videoId) {
          setStudyVideoIds([data.videoId]);
        }
      }
    } catch {
      // Fallback button in modal handles local dev without /api
    } finally {
      setStudyVideoLoading(false);
    }
  }
  const [bookmarkedTopics, setBookmarkedTopics] = useState<Record<string, boolean>>(() => {
    try {
      return JSON.parse(localStorage.getItem("ai_roadmap_bookmarks") || "{}");
    } catch {
      return {};
    }
  });

  function toggleBookmark(k: string) {
    setBookmarkedTopics((prev) => {
      const next = { ...prev, [k]: !prev[k] };
      localStorage.setItem("ai_roadmap_bookmarks", JSON.stringify(next));
      return next;
    });
  }

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        document.getElementById("roadmap-search-input")?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
  const isCreator = currentUser?.email?.toLowerCase() === "manianuram2312@gmail.com";

  useEffect(() => {
    fetch("/roadmap_updates.json")
      .then((res) => {
        const isJson = res.headers.get("content-type")?.includes("application/json");
        return res.ok && isJson ? res.json() : null;
      })
      .then((data) => {
        if (data && Array.isArray(data.updates)) {
          setRoadmapUpdates(data.updates);
        }
        if (data && data.lastCheckedAt) {
          setLastCheckedAt(data.lastCheckedAt);
        }
      })
      .catch(() => {});
  }, []);

  function handleApplyRoadmapUpdate(item: RoadmapUpdateItem) {
    const nextApplied = Array.from(new Set([...appliedUpdateIds, item.id]));
    setAppliedUpdateIds(nextApplied);
    localStorage.setItem("ai_roadmap_applied_updates", JSON.stringify(nextApplied));
    if (isSupabaseConfigured) {
      supabase
        .from("custom_roadmap_topics")
        .upsert(
          {
            id: item.id,
            level_index: item.levelIndex,
            section_name: item.sectionName,
            topic_name: item.suggestedTopic,
            reason: item.reason,
          },
          { onConflict: "id" }
        )
        .then(() => {});
    }
    setActiveUpdateModal(null);
  }
  const lastTickRef = useRef<number>(
    parseInt(localStorage.getItem("ai_roadmap_last_tick_at") || "0", 10) || 0
  );
  const activeStudyMsRef = useRef<number>(0);
  const lastVisibleAtRef = useRef<number>(
    document.visibilityState === "visible" ? Date.now() : 0
  );

  // Track active tab study time (pauses when tab is hidden)
  useEffect(() => {
    const handleVisibility = () => {
      const now = Date.now();
      if (document.visibilityState === "hidden") {
        if (lastVisibleAtRef.current > 0) {
          activeStudyMsRef.current += now - lastVisibleAtRef.current;
          lastVisibleAtRef.current = 0;
        }
      } else {
        lastVisibleAtRef.current = now;
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  function getActiveStudyMsSinceLastTick(): number {
    const now = Date.now();
    const studyLinkAt = parseInt(localStorage.getItem("ai_roadmap_study_link_at") || "0", 10) || 0;
    const lastTick = Math.max(
      lastTickRef.current,
      parseInt(localStorage.getItem("ai_roadmap_last_tick_at") || "0", 10) || 0
    );
    if (studyLinkAt > lastTick) {
      return now - lastTick;
    }
    const currentSessionMs =
      lastVisibleAtRef.current > 0 ? now - lastVisibleAtRef.current : 0;
    return activeStudyMsRef.current + currentSessionMs;
  }

  function toggleTopic(k: string) {
    const isCurrentlyDone = !!state[k];
    if (isCurrentlyDone) {
      // Allow unchecking anytime without cooldown
      setState((prev) => ({ ...prev, [k]: false }));
      return;
    }

    const COOLDOWN_MS = 10 * 60 * 1000; // 10 minutes
    const now = Date.now();
    const storedLastTick = parseInt(localStorage.getItem("ai_roadmap_last_tick_at") || "0", 10) || 0;
    const lastTick = Math.max(lastTickRef.current, storedLastTick);
    const activeMs = getActiveStudyMsSinceLastTick();

    if (lastTick && (now - lastTick < COOLDOWN_MS || activeMs < COOLDOWN_MS)) {
      const remainingWall = Math.max(0, COOLDOWN_MS - (now - lastTick));
      const remainingActive = Math.max(0, COOLDOWN_MS - activeMs);
      const remainingMs = Math.max(remainingWall, remainingActive);
      const mins = Math.floor(remainingMs / 60000);
      const secs = Math.ceil((remainingMs % 60000) / 1000);

      // Track continuous rapid tick attempts
      const attemptsStr = localStorage.getItem("ai_roadmap_rapid_attempts");
      const attempts = attemptsStr ? parseInt(attemptsStr, 10) + 1 : 1;
      localStorage.setItem("ai_roadmap_rapid_attempts", String(attempts));

      if (attempts >= 3) {
        const logEntry = {
          timestamp: new Date(now).toISOString(),
          reason: "3+ continuous rapid topic ticks attempted within 10-minute active study cooldown",
          topicKey: k,
        };
        const existingLogs = JSON.parse(localStorage.getItem("ai_roadmap_suspicious_logs") || "[]");
        existingLogs.push(logEntry);
        localStorage.setItem("ai_roadmap_suspicious_logs", JSON.stringify(existingLogs));
        if (currentUser?.id) {
          syncSuspiciousActivityToCloud(currentUser.id, existingLogs);
        }
        setSuspiciousAlert(
          "Suspicious Activity Detected: Continuous rapid ticking without studying! Please spend at least 10 minutes of active study per topic."
        );
      }

      setCooldownMessage(
        `Please wait ${mins}m ${secs}s of active study before marking the next topic.`
      );
      setTimeout(() => setCooldownMessage(null), 5000);
      return;
    }

    // Open Knowledge Check gate before marking topic complete
    setQuizAnswer("");
    setQuizGateTopicKey(k);
  }

  function confirmQuizAndCompleteTopic() {
    if (!quizGateTopicKey || quizAnswer.trim().length < 15) return;
    const now = Date.now();
    lastTickRef.current = now;
    activeStudyMsRef.current = 0;
    lastVisibleAtRef.current = document.visibilityState === "visible" ? now : 0;
    localStorage.setItem("ai_roadmap_last_tick_at", String(now));
    localStorage.setItem("ai_roadmap_rapid_attempts", "0");
    setCooldownMessage(null);
    setSuspiciousAlert(null);
    setState((prev) => ({ ...prev, [quizGateTopicKey]: true }));
    setQuizGateTopicKey(null);
    setQuizAnswer("");
  }
  function reset() {
    if (confirm("Reset all progress? Idhu undo aagadhu.")) setState({});
  }

  return (
    <div className="min-h-screen">
      <AINewsModal
        isOpen={isNewsModalOpen}
        onClose={() => setIsNewsModalOpen(false)}
      />
      <AIIDEsModal
        isOpen={isIDEsModalOpen}
        onClose={() => setIsIDEsModalOpen(false)}
      />
      <PromptPlaygroundModal
        isOpen={isPromptStudioOpen}
        onClose={() => setIsPromptStudioOpen(false)}
        onOpenKeySettings={() => setIsKeyModalOpen(true)}
      />
      {tourStep !== null && TOUR_STEPS[tourStep] && (
        <>
          {tourRect && (
            <div
              className="fixed z-50 pointer-events-none rounded-xl ring-2 ring-emerald-400 shadow-[0_0_25px_rgba(52,211,153,0.7)] transition-all duration-300"
              style={{
                top: tourRect.top - 4,
                left: tourRect.left - 4,
                width: tourRect.width + 8,
                height: tourRect.height + 8,
              }}
            >
              <span className="absolute -bottom-3 -right-3 text-lg animate-bounce">👆</span>
            </div>
          )}
          <div
            className="fixed z-50 w-80 rounded-2xl border border-emerald-500/40 bg-card/95 p-4 shadow-2xl backdrop-blur-md space-y-3 transition-all duration-300"
            style={
              tourRect
                ? {
                    top: Math.min(window.innerHeight - 200, tourRect.top + tourRect.height + 16),
                    left: Math.max(16, Math.min(window.innerWidth - 336, tourRect.left)),
                  }
                : { bottom: 20, right: 20 }
            }
          >
          <div className="flex items-start justify-between gap-2">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              Quick Tour • {tourStep + 1}/{TOUR_STEPS.length}
            </span>
            <button
              type="button"
              onClick={finishTour}
              className="text-xs text-muted-foreground hover:text-foreground font-bold"
            >
              Skip ✕
            </button>
          </div>
          <div>
            <h4 className="text-sm font-bold text-foreground">{TOUR_STEPS[tourStep].title}</h4>
            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
              {TOUR_STEPS[tourStep].desc}
            </p>
          </div>
          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={() => setTourStep((s) => (s !== null && s > 0 ? s - 1 : 0))}
              disabled={tourStep === 0}
              className="px-3 py-1 rounded-lg border border-border text-xs font-medium text-muted-foreground hover:text-foreground disabled:opacity-40"
            >
              Back
            </button>
            {tourStep < TOUR_STEPS.length - 1 ? (
              <button
                type="button"
                onClick={() => setTourStep((s) => (s !== null ? s + 1 : 0))}
                className="px-3.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-semibold transition"
              >
                Next →
              </button>
            ) : (
              <button
                type="button"
                onClick={finishTour}
                className="px-3.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-semibold transition"
              >
                Got it! ✓
              </button>
            )}
          </div>
        </div>
        </>
      )}
      <AIMockInterviewModal
        isOpen={isMockInterviewOpen}
        onClose={() => {
          setIsMockInterviewOpen(false);
          setMockInterviewTopic(null);
        }}
        onOpenKeySettings={() => setIsKeyModalOpen(true)}
        levels={roadmapData}
        initialTopic={mockInterviewTopic}
      />
      {wikiTopic && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-3xl rounded-2xl border border-blue-500/30 bg-card shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-blue-400" />
                <span className="text-sm font-bold text-foreground truncate">
                  {wikiData?.title || wikiTopic}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setWikiTopic(null)}
                className="text-muted-foreground hover:text-foreground text-sm font-bold px-2"
              >
                ✕
              </button>
            </div>
            <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
              {wikiLoading ? (
                <p className="text-xs text-muted-foreground text-center py-8">Loading Wikipedia article...</p>
              ) : (
                <>
                  {wikiData?.thumbnail && (
                    <img
                      src={wikiData.thumbnail}
                      alt={wikiData.title}
                      className="w-full max-h-48 object-cover rounded-xl border border-border"
                    />
                  )}
                  <p className="text-xs sm:text-sm leading-relaxed text-foreground/90 whitespace-pre-line">
                    {wikiData?.extract}
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      )}
      {studyVideoTopic && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-3xl rounded-2xl border border-rose-500/30 bg-card shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <div className="flex items-center gap-2">
                <Youtube className="h-4 w-4 text-rose-400" />
                <span className="text-sm font-bold text-foreground truncate">
                  Study Video: {studyVideoTopic}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={studyVideoLang}
                  onChange={(e) => {
                    const nextLang = e.target.value;
                    setStudyVideoLang(nextLang);
                    if (studyVideoTopic) openInAppStudyVideo(studyVideoTopic, nextLang);
                  }}
                  className="h-7 px-2 rounded-lg border border-border bg-background text-[11px] font-medium text-foreground focus:outline-none focus:border-rose-400"
                >
                  {worldLanguages.map((lang, i) => (
                    <option key={lang} value={lang}>
                      {i === 0 ? "1. Tamil" : i === 1 ? "2. English" : lang}
                    </option>
                  ))}
                </select>
                {studyVideoIds.length > 1 && (
                  <div className="flex items-center gap-1 mr-2">
                    <button
                      type="button"
                      onClick={() => setStudyVideoIndex((i) => Math.max(0, i - 1))}
                      disabled={studyVideoIndex === 0}
                      className="px-2 py-1 rounded-lg border border-border text-[11px] font-medium text-muted-foreground hover:text-foreground disabled:opacity-40"
                    >
                      Prev
                    </button>
                    <span className="text-[11px] text-muted-foreground px-1">
                      {studyVideoIndex + 1}/{studyVideoIds.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => setStudyVideoIndex((i) => Math.min(studyVideoIds.length - 1, i + 1))}
                      disabled={studyVideoIndex === studyVideoIds.length - 1}
                      className="px-2 py-1 rounded-lg border border-border text-[11px] font-medium text-muted-foreground hover:text-foreground disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => setStudyVideoTopic(null)}
                  className="text-muted-foreground hover:text-foreground text-sm font-bold px-2"
                >
                  ✕
                </button>
              </div>
            </div>
            <div className="aspect-video w-full bg-black flex items-center justify-center">
              {studyVideoLoading ? (
                <span className="text-xs text-muted-foreground">Loading video via YouTube InnerTube...</span>
              ) : studyVideoId ? (
                <iframe
                  src={`https://www.youtube.com/embed/${studyVideoId}?autoplay=1`}
                  title={studyVideoTopic}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <a
                  href={`https://www.youtube.com/results?search_query=${encodeURIComponent(studyVideoTopic + " AI ML tutorial")}`}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => localStorage.setItem("ai_roadmap_study_link_at", String(Date.now()))}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold transition"
                >
                  Open Tutorial on YouTube ↗
                </a>
              )}
            </div>
          </div>
        </div>
      )}
      {quizGateTopicKey && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-emerald-500/30 bg-card p-5 shadow-2xl space-y-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
                Knowledge Check Gate
              </p>
              <h3 className="text-base font-bold text-foreground mt-1">
                {quizGateTopicKey.split("::").pop()}
              </h3>
              <p className="text-xs text-muted-foreground mt-1">
                Write 1 key takeaway you learned from this topic (min 15 characters) to mark it complete:
              </p>
            </div>
            <textarea
              value={quizAnswer}
              onChange={(e) => setQuizAnswer(e.target.value)}
              rows={3}
              placeholder="e.g., Learned how attention weights scale by sqrt(d_k)..."
              className="w-full rounded-xl border border-border bg-background p-3 text-xs text-foreground focus:outline-none focus:border-emerald-400"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setQuizGateTopicKey(null)}
                className="px-3 py-1.5 rounded-lg border border-border text-xs font-medium text-muted-foreground hover:text-foreground"
              >
                Cancel
              </button>
              <button
                onClick={confirmQuizAndCompleteTopic}
                disabled={quizAnswer.trim().length < 15}
                className="px-3.5 py-1.5 rounded-lg bg-emerald-500 text-slate-950 text-xs font-semibold hover:bg-emerald-400 transition disabled:opacity-40"
              >
                Verify &amp; Mark Complete
              </button>
            </div>
          </div>
        </div>
      )}
      {currentUser && (
        <div className="fixed bottom-4 left-4 z-40 hidden sm:flex items-center gap-1.5 rounded-full border border-border bg-card/90 px-3 py-1 text-[11px] font-medium text-muted-foreground shadow-md backdrop-blur-md">
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              syncStatus === "synced"
                ? "bg-emerald-400"
                : syncStatus === "syncing"
                ? "bg-amber-400 animate-pulse"
                : "bg-red-400"
            }`}
          />
          <span>
            {syncStatus === "synced"
              ? "Cloud Synced ✓"
              : syncStatus === "syncing"
              ? "Syncing..."
              : "Offline (Saved locally)"}
          </span>
        </div>
      )}
      {!studyVideoTopic && <ContentProtection currentUser={currentUser} />}
      {(cooldownMessage || suspiciousAlert) && (
        <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm">
          {suspiciousAlert && (
            <div className="rounded-xl border border-red-500/40 bg-red-950/90 px-4 py-3 text-xs font-medium text-red-200 shadow-xl backdrop-blur-md flex items-start justify-between gap-3">
              <span>{suspiciousAlert}</span>
              <button
                onClick={() => setSuspiciousAlert(null)}
                className="text-red-300 hover:text-white shrink-0 font-bold"
              >
                ✕
              </button>
            </div>
          )}
          {cooldownMessage && (
            <div className="rounded-xl border border-amber-500/40 bg-amber-950/90 px-4 py-3 text-xs font-medium text-amber-200 shadow-xl backdrop-blur-md">
              {cooldownMessage}
            </div>
          )}
        </div>
      )}
      {isCreator && roadmapUpdates.filter((u) => !appliedUpdateIds.includes(u.id)).length > 0 && (
        <div className="mx-auto max-w-5xl px-4 pt-3">
          <div className="rounded-xl border border-cyan-500/30 bg-cyan-950/40 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-cyan-200 font-medium">
              {roadmapUpdates.filter((u) => !appliedUpdateIds.includes(u.id)).length} section update(s) needed based on latest AI trends.
            </span>
            <div className="flex flex-wrap gap-2">
              {roadmapUpdates
                .filter((u) => !appliedUpdateIds.includes(u.id))
                .map((u) => (
                  <button
                    key={u.id}
                    onClick={() => setActiveUpdateModal(u)}
                    className="px-2.5 py-1 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 hover:bg-cyan-500/30 transition font-medium"
                  >
                    Update Needed: {u.sectionName}
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}
      {isCreator && activeUpdateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-5 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                  Section Update Verification
                </p>
                <h3 className="text-base font-bold text-foreground mt-0.5">
                  {activeUpdateModal.sectionName}
                </h3>
              </div>
              <button
                onClick={() => setActiveUpdateModal(null)}
                className="text-muted-foreground hover:text-foreground text-sm font-bold"
              >
                ✕
              </button>
            </div>
            <div className="rounded-xl border border-border bg-muted/40 p-3 space-y-1.5 text-xs">
              <p className="font-semibold text-foreground">
                Suggested Topic: {activeUpdateModal.suggestedTopic}
              </p>
              <p className="text-muted-foreground">{activeUpdateModal.reason}</p>
              {activeUpdateModal.sourceUrl && (
                <a
                  href={activeUpdateModal.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-block text-cyan-400 hover:underline pt-1"
                >
                  Verify Source ↗
                </a>
              )}
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setActiveUpdateModal(null)}
                className="px-3 py-1.5 rounded-lg border border-border text-xs font-medium text-muted-foreground hover:text-foreground"
              >
                Later
              </button>
              <button
                onClick={() => handleApplyRoadmapUpdate(activeUpdateModal)}
                className="px-3.5 py-1.5 rounded-lg bg-cyan-500 text-slate-950 text-xs font-semibold hover:bg-cyan-400 transition"
              >
                Verify &amp; Apply Update
              </button>
            </div>
          </div>
        </div>
      )}
      <Header
        pct={pct}
        hasApiKey={hasApiKey}
        activeProviderName={activeProviderName}
        theme={theme}
        currentUser={currentUser}
        onToggleTheme={toggleTheme}
        onOpenKeyModal={() => setIsKeyModalOpen(true)}
        onOpenAboutModal={() => setIsAboutModalOpen(true)}
        onOpenNotesModal={() => {
          if (!currentUser) {
            setAuthReason("Sign in with Google to access AI Learning Notes.");
            setIsAuthModalOpen(true);
            return;
          }
          setIsNotesModalOpen(true);
        }}
        onOpenRolesModal={() => {
          if (!currentUser) {
            setAuthReason("Sign in with Google to explore AI Roles.");
            setIsAuthModalOpen(true);
            return;
          }
          setIsRolesModalOpen(true);
        }}
        onOpenIDEsModal={() => {
          if (!currentUser) {
            setAuthReason("Sign in with Google to explore AI IDEs.");
            setIsAuthModalOpen(true);
            return;
          }
          setIsIDEsModalOpen(true);
        }}
        onOpenNewsModal={() => {
          if (!currentUser) {
            setAuthReason("Sign in with Google to read Live AI News.");
            setIsAuthModalOpen(true);
            return;
          }
          setIsNewsModalOpen(true);
        }}
        onOpenMockInterview={() => {
          if (!currentUser) {
            setAuthReason("Sign in with Google to start AI Mock Interview.");
            setIsAuthModalOpen(true);
            return;
          }
          setIsMockInterviewOpen(true);
        }}
        onOpenPromptStudio={() => {
          if (!currentUser) {
            setAuthReason("Sign in with Google to use AI Prompt Studio.");
            setIsAuthModalOpen(true);
            return;
          }
          setIsPromptStudioOpen(true);
        }}
        onOpenAILabModal={() => {
          setActiveLabTopic(null);
          setIsAILabModalOpen(true);
        }}
        onOpenPromptStudio={() => setIsPromptStudioOpen(true)}
        onOpenAuthModal={() => {
          setAuthReason("Sign in with Google to sync your roadmap progress and unlock full AI study features.");
          setIsAuthModalOpen(true);
        }}
        onOpenSettingsModal={() => setIsSettingsModalOpen(true)}
        onOpenScheduleModal={() => {
          if (!currentUser) {
            setAuthReason("Sign in with Google to manage your Study Schedule.");
            setIsAuthModalOpen(true);
            return;
          }
          setIsScheduleModalOpen(true);
        }}
        onOpenLeaderboardModal={() => setIsLeaderboardModalOpen(true)}
        onSignOut={handleSignOut}
      />
      <DiagonalCurtainReveal />
      <div className="relative z-10 bg-background">
        <Hero
        done={done}
        pct={pct}
        completedLevels={completedLevels}
        lastCheckedAt={lastCheckedAt}
        onOpenAboutModal={() => setIsAboutModalOpen(true)}
        onOpenNotesModal={() => {
          if (!currentUser) {
            setAuthReason("Sign in with Google to access AI Learning Notes.");
            setIsAuthModalOpen(true);
            return;
          }
          setIsNotesModalOpen(true);
        }}
        onOpenRolesModal={() => {
          if (!currentUser) {
            setAuthReason("Sign in with Google to explore AI Roles.");
            setIsAuthModalOpen(true);
            return;
          }
          setIsRolesModalOpen(true);
        }}
        onOpenIDEsModal={() => {
          if (!currentUser) {
            setAuthReason("Sign in with Google to explore AI IDEs.");
            setIsAuthModalOpen(true);
            return;
          }
          setIsIDEsModalOpen(true);
        }}
        onOpenNewsModal={() => {
          if (!currentUser) {
            setAuthReason("Sign in with Google to read Live AI News.");
            setIsAuthModalOpen(true);
            return;
          }
          setIsNewsModalOpen(true);
        }}
        onOpenMockInterview={() => {
          if (!currentUser) {
            setAuthReason("Sign in with Google to start AI Mock Interview.");
            setIsAuthModalOpen(true);
            return;
          }
          setIsMockInterviewOpen(true);
        }}
        onOpenPromptStudio={() => {
          if (!currentUser) {
            setAuthReason("Sign in with Google to use AI Prompt Studio.");
            setIsAuthModalOpen(true);
            return;
          }
          setIsPromptStudioOpen(true);
        }}
      />
      <BenefitsMarquee />
      <div className="mt-10">
        <Showcase />
      </div>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 pb-32">
        {/* Clash of Clans Style Interactive Battle Pass Journey Bar */}
        <BattlePassJourney
          completedTopicsCount={done}
          totalTopicsCount={TOTAL_TOPICS}
          />

        <Controls
          filter={filter}
          setFilter={setFilter}
          query={query}
          setQuery={setQuery}
          onReset={reset}
        />

        <div className="mt-8 flex flex-col lg:flex-row gap-6 items-start">
          {/* Main Roadmap Accordion List */}
          <ol className="flex-1 w-full min-w-0 space-y-4">
            {ROADMAP.filter((lvl) => {
              if (filter === "abbrev") return lvl.short === "Technical Abbreviations";
              if (filter === "lab") {
                return lvl.sections.some((s) => s.topics.some((tp) => !!getLabForTopic(tp.name)));
              }
              return true;
            }).map((lvl, lIdx) => {
              const isLocked = !currentUser && lIdx > 0; // Only Level 0 (Foundation) is previewable. Level 1+ locked without login.

              // Journey Track Prerequisite Logic:
              // If journeyTrack is enabled, level N requires level N-1 to be completed
              let isPrereqLocked = false;
              let prereqLevelName = "";
              if (journeyTrack && lIdx > 0 && lvl.short !== "Technical Abbreviations") {
                const prevLvl = ROADMAP[lIdx - 1];
                if (prevLvl) {
                  const prevTotal = prevLvl.sections.reduce((acc, s) => acc + s.topics.length, 0);
                  const prevDone = prevLvl.sections
                    .flatMap((s) => s.topics.map((tp) => keyFor(lIdx - 1, s.name, tp.name)))
                    .filter((k) => state[k]).length;
                  if (prevDone < prevTotal) {
                    isPrereqLocked = true;
                    prereqLevelName = `L${(lIdx - 1).toString().padStart(2, "0")}: ${prevLvl.short}`;
                  }
                }
              }

              return (
                <LevelCard
                  key={lIdx}
                  lvl={lvl}
                  lIdx={lIdx}
                  state={state}
                  isLocked={isLocked}
                  isPrereqLocked={isPrereqLocked}
                  prereqLevelName={prereqLevelName}
                  open={filter === "abbrev" || filter === "lab" ? true : !!openLevels[lIdx]}
                  setOpen={(v) => {
                    if (isLocked) {
                      setAuthReason(`Sign in with Google to unlock Level ${lIdx.toString().padStart(2, "0")}: ${lvl.short} and advanced topics.`);
                      setIsAuthModalOpen(true);
                      return;
                    }
                    setOpenLevels((p) => ({ ...p, [lIdx]: v }));
                  }}
                  onToggle={(k) => {
                    if (!currentUser || isLocked) {
                      setAuthReason("Sign in with Google to track your progress and mark topics complete.");
                      setIsAuthModalOpen(true);
                      return;
                    }
                    toggleTopic(k);
                  }}
                  onAskAi={(topicName, sectionName) => {
                    if (!currentUser) {
                      setAuthReason("Sign in with Google to access the interactive AI Study Studio.");
                      setIsAuthModalOpen(true);
                      return;
                    }
                    setAiModalContext({
                      levelNumber: lIdx,
                      levelName: lvl.short,
                      sectionName,
                      topicName,
                    });
                  }}
                  onOpenLab={(topicName) => {
                    setActiveLabTopic(topicName);
                    setIsAILabModalOpen(true);
                  }}
                  onWatchVideo={(topicName) => openInAppStudyVideo(topicName)}
                  onOpenWiki={(topicName) => openInAppWiki(topicName)}
                  onOpenMock={(topicName) => {
                    if (!currentUser) {
                      setAuthReason("Sign in with Google to start AI Mock Interview.");
                      setIsAuthModalOpen(true);
                      return;
                    }
                    setMockInterviewTopic(topicName);
                    setIsMockInterviewOpen(true);
                  }}
                  filter={filter}
                  query={query.trim().toLowerCase()}
                />
              );
            })}
          </ol>

          {/* Side AI Explain Panel */}
          {aiModalContext && (
            <AIExplainPanel
              isOpen={!!aiModalContext}
              onClose={() => setAiModalContext(null)}
              onOpenKeySettings={() => setIsKeyModalOpen(true)}
              topicContext={aiModalContext}
            />
          )}
          {/* About & Get in Touch Card (Right before Footer Reveal) */}
        </div>

        <section className="mt-16 w-full max-w-4xl mx-auto rounded-2xl border border-border bg-surface shadow-2xl overflow-hidden flex flex-col md:flex-row">
          {/* Character Image Column */}
          <div className="w-full md:w-4/12 bg-gradient-to-b from-primary/10 via-surface-2 to-surface flex flex-col items-center justify-end p-6 relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,oklch(0.72_0.16_160/0.25),transparent_70%)] pointer-events-none" />
            <img
              src={heroCharacter}
              alt="Manikandan - AI Engineer"
              className="relative z-10 w-44 sm:w-52 object-contain drop-shadow-[0_15px_30px_rgba(0,0,0,0.8)]"
            />
          </div>

          {/* Info Bio Column */}
          <div className={`w-full ${activeContact ? "md:w-5/12" : "md:w-8/12"} p-6 sm:p-7 flex flex-col justify-between space-y-4 transition-all`}>
            <div className="space-y-3">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-primary/10 border border-primary/20 text-primary-glow font-mono text-[10px] uppercase tracking-wider">
                <Sparkles className="h-3 w-3" /> Creator &amp; Curator
              </div>

              <div>
                <h3 className="font-display text-2xl font-bold text-foreground">
                  Manikandan
                </h3>
                <p className="text-xs text-muted-foreground font-mono mt-0.5">
                  AI &amp; Machine Learning Engineer
                </p>
              </div>

              <p className="text-xs sm:text-[13px] text-foreground/80 leading-relaxed font-sans">
                Smart Canvas Grow is crafted as a production-grade, zero-fluff engineering roadmap. Curated to take engineers from computer system fundamentals all the way to autonomous multi-agent orchestration, RAG architectures, and enterprise LLMOps.
              </p>

              {/* Contact Channel Buttons */}
              <div className="flex flex-wrap gap-2 pt-2">
                {(
                  [
                    {
                      id: "mail",
                      label: "Mail",
                      Icon: Mail,
                      url: "mailto:manikandan@smartcanvasgrow.dev?subject=Hello%20Manikandan%20-%20Smart%20Canvas%20Grow&body=Hi%20Manikandan%2C%0A%0AI%20came%20across%20Smart%20Canvas%20Grow%20and%20would%20love%20to%20connect%20with%20you!",
                    },
                    {
                      id: "instagram",
                      label: "Instagram",
                      Icon: Instagram,
                      url: "https://instagram.com/",
                    },
                    {
                      id: "whatsapp",
                      label: "WhatsApp",
                      Icon: MessageCircle,
                      url: "https://wa.me/?text=Hi%20Manikandan!%20Saw%20your%20AI%20%26%20ML%20Roadmap.",
                    },
                    {
                      id: "linkedin",
                      label: "LinkedIn",
                      Icon: Linkedin,
                      url: "https://linkedin.com/in/",
                    },
                  ] as const
                ).map((item) => {
                  const isActive = activeContact === item.id;
                  const Icon = item.Icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        const isMobile =
                          typeof window !== "undefined" &&
                          (window.innerWidth < 768 ||
                            /Android|iPhone|iPad|iPod/i.test(navigator.userAgent));
                        if (isMobile) {
                          window.open(item.url, "_blank", "noopener,noreferrer");
                        } else {
                          setActiveContact(isActive ? null : item.id);
                        }
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${
                        isActive
                          ? "bg-primary/15 border-primary/50 text-primary"
                          : "bg-surface-2/60 border-border text-foreground/85 hover:border-primary/40 hover:text-foreground"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-3 border-t border-border flex items-center justify-between text-xs gap-2">
              <span className="font-mono text-[11px] text-muted-foreground">
                Built for serious AI builders
              </span>
              <a
                href="mailto:manikandan@smartcanvasgrow.dev?subject=Hello%20Manikandan%20-%20Smart%20Canvas%20Grow&body=Hi%20Manikandan%2C%0A%0AI%20came%20across%20Smart%20Canvas%20Grow%20and%20would%20love%20to%20connect%20with%20you%20regarding%20AI%20%26%20ML!"
                className="px-4 py-1.5 rounded-lg bg-primary text-primary-foreground font-medium text-xs shadow-glow hover:opacity-95 transition"
              >
                Get in Touch
              </a>
            </div>
          </div>

          {/* Right-Hand Side QR Code Panel (Desktop) */}
          {activeContact && (() => {
            const contactMap = {
              mail: {
                title: "Email Compose",
                url: "mailto:manikandan@smartcanvasgrow.dev?subject=Hello%20Manikandan%20-%20Smart%20Canvas%20Grow&body=Hi%20Manikandan%2C%0A%0AI%20came%20across%20Smart%20Canvas%20Grow%20and%20would%20love%20to%20connect!",
              },
              instagram: {
                title: "Instagram",
                url: "https://instagram.com/",
              },
              whatsapp: {
                title: "WhatsApp",
                url: "https://wa.me/?text=Hi%20Manikandan!%20Saw%20your%20AI%20%26%20ML%20Roadmap.",
              },
              linkedin: {
                title: "LinkedIn",
                url: "https://linkedin.com/in/",
              },
            } as const;
            const current = contactMap[activeContact];
            const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(
              current.url
            )}`;
            return (
              <div className="hidden md:flex md:w-3/12 border-l border-border bg-surface-2/40 p-5 flex-col items-center justify-center text-center gap-3">
                <span className="text-[11px] font-mono uppercase tracking-wider text-primary">
                  Scan {current.title}
                </span>
                <div className="p-2 rounded-xl bg-white shadow-md">
                  <img
                    src={qrSrc}
                    alt={`${current.title} QR Code`}
                    className="w-32 h-32 object-contain"
                  />
                </div>
                <a
                  href={current.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] font-mono text-muted-foreground hover:text-primary underline"
                >
                  Open directly →
                </a>
              </div>
            );
          })()}
        </section>
        </main>
      </div>
      <div className="hidden md:block h-[320px] pointer-events-none" aria-hidden="true" />

      <AIKeysModal
        isOpen={isKeyModalOpen}
        onClose={() => setIsKeyModalOpen(false)}
        onKeysUpdated={checkApiKey}
      />

      <AboutModal
        isOpen={isAboutModalOpen}
        onClose={() => setIsAboutModalOpen(false)}
      />

      <AINotesModal
        isOpen={isNotesModalOpen}
        onClose={() => setIsNotesModalOpen(false)}
      />

      <AIRolesModal
        isOpen={isRolesModalOpen}
        onClose={() => setIsRolesModalOpen(false)}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        reason={authReason}
        onSuccess={() => {
          const demo = localStorage.getItem("scg_demo_user");
          if (demo) setCurrentUser(JSON.parse(demo));
        }}
      />

      <SettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        currentUser={currentUser}
        journeyTrack={journeyTrack}
        onToggleJourneyTrack={toggleJourneyTrack}
        onOpenKeysModal={() => setIsKeyModalOpen(true)}
        hasApiKey={hasApiKey}
        activeProviderName={activeProviderName}
        onOpenAuthModal={() => {
          setAuthReason("Sign in with Google to sync your roadmap progress and unlock full AI study features.");
          setIsAuthModalOpen(true);
        }}
        onOpenAILabModal={() => setIsAILabModalOpen(true)}
        onSignOut={handleSignOut}
        theme={theme}
        onToggleTheme={toggleTheme}
        completedTopicsCount={done}
        totalTopicsCount={TOTAL_TOPICS}
      />

      <AILabModal
        isOpen={isAILabModalOpen}
        onClose={() => {
          setIsAILabModalOpen(false);
          setActiveLabTopic(null);
        }}
        initialTopicName={activeLabTopic}
      />

      <StudyScheduleModal
        isOpen={isScheduleModalOpen}
        onClose={() => setIsScheduleModalOpen(false)}
      />

      <LeaderboardModal
        isOpen={isLeaderboardModalOpen}
        onClose={() => setIsLeaderboardModalOpen(false)}
        currentUserId={currentUser?.id}
      />

      <LegalModal
        isOpen={isLegalModalOpen}
        initialDoc={legalDocType}
        onClose={() => setIsLegalModalOpen(false)}
      />

      <FeedbackModal
        isOpen={isFeedbackModalOpen}
        onClose={() => setIsFeedbackModalOpen(false)}
        currentUser={currentUser}
      />

      {/* MOBILE BOTTOM NAVIGATION BAR (Icon-Only Clean 3D App Bar - 4 Essential Items) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-background/90 backdrop-blur-2xl border-t border-white/10 px-4 py-2 shadow-[0_-10px_30px_rgba(0,0,0,0.7)]">
        <div className="flex items-center justify-around gap-4 max-w-xs mx-auto">
          {/* 1. Leaderboard (3D Trophy) */}
          <button
            onClick={() => setIsLeaderboardModalOpen(true)}
            className="p-1.5 rounded-2xl hover:bg-white/5 active:scale-90 transition transform"
            title="Leaderboard Ranks"
          >
            <Icon3DLeaderboard className="w-8 h-8 drop-shadow-[0_2px_8px_rgba(234,179,8,0.35)]" />
          </button>

          {/* 2. Daily Calendar Slot (3D Calendar) */}
          <button
            onClick={() => setIsScheduleModalOpen(true)}
            className="p-1.5 rounded-2xl hover:bg-white/5 active:scale-90 transition transform"
            title="Google Calendar Daily Slot"
          >
            <Icon3DCalendar className="w-8 h-8 drop-shadow-[0_2px_8px_rgba(59,130,246,0.35)]" />
          </button>

          {/* 4. Settings Hub (3D Chrome Gear) */}
          <button
            onClick={() => setIsSettingsModalOpen(true)}
            className="p-1.5 rounded-2xl hover:bg-white/5 active:scale-90 transition transform relative"
            title="Settings & AI Keys"
          >
            <Icon3DSettings className="w-8 h-8 drop-shadow-[0_2px_8px_rgba(14,165,233,0.35)]" />
            {hasApiKey && (
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-emerald-400 ring-2 ring-black" />
            )}
          </button>
        </div>
      </nav>

      <Footer
        onOpenLegal={(type) => {
          setLegalDocType(type);
          setIsLegalModalOpen(true);
        }}
        onOpenAbout={() => setIsAboutModalOpen(true)}
        onOpenFeedback={() => setIsFeedbackModalOpen(true)}
      />
    </div>
  );
}

function Header({
  pct,
  hasApiKey,
  activeProviderName,
  theme,
  onToggleTheme,
  onOpenKeyModal,
  onOpenAboutModal,
  onOpenNotesModal,
  onOpenRolesModal,
  onOpenIDEsModal,
  onOpenNewsModal,
  onOpenMockInterview,
  onOpenPromptStudio,
  onOpenAILabModal,
  currentUser,
  onOpenAuthModal,
  onOpenSettingsModal,
  onOpenScheduleModal,
  onOpenLeaderboardModal,
  onSignOut,
}: {
  pct: number;
  hasApiKey: boolean;
  activeProviderName: string | null;
  theme: "dark" | "light";
  currentUser: any;
  onToggleTheme: () => void;
  onOpenKeyModal: () => void;
  onOpenAboutModal: () => void;
  onOpenNotesModal: () => void;
  onOpenRolesModal: () => void;
  onOpenIDEsModal: () => void;
  onOpenNewsModal: () => void;
  onOpenMockInterview: () => void;
  onOpenPromptStudio: () => void;
  onOpenAILabModal: () => void;
  onOpenAuthModal: () => void;
  onOpenSettingsModal: () => void;
  onOpenScheduleModal: () => void;
  onOpenLeaderboardModal: () => void;
  onSignOut: () => void;
}) {
  const userDisplayName =
    currentUser?.user_metadata?.full_name ||
    currentUser?.user_metadata?.name ||
    currentUser?.email?.split("@")[0] ||
    "User";

  const userAvatar = currentUser?.user_metadata?.avatar_url;

  return (
    <header className="sticky top-0 z-40 bg-background/90 backdrop-blur-xl border-b border-border">
      <div className="mx-auto max-w-7xl px-3 sm:px-6 h-14 flex items-center justify-between">
        {/* Left: Colorful Logo Icon + SCG (Mobile) / Full Name (Desktop) */}
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-emerald-400 via-primary to-cyan-500 grid place-items-center shadow-[0_0_15px_rgba(52,199,89,0.5)] border border-white/20 shrink-0">
            <Zap className="h-4 w-4 text-black stroke-[2.5]" />
          </div>
          <span className="font-display text-base sm:text-lg font-bold tracking-tight text-foreground">
            <span className="sm:hidden">SCG</span>
            <span className="hidden sm:inline">Smart Canvas Grow</span>
          </span>
          <span className="hidden md:inline text-xs text-muted-foreground font-mono ml-1">
            / ai-ml-roadmap
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* AI Prompt Studio Button */}
          <button
            onClick={onOpenPromptStudio}
            className="h-8 w-8 rounded-full border border-border bg-surface hover:bg-surface-2 grid place-items-center text-muted-foreground hover:text-emerald-400 hover:border-emerald-400/40 transition-all shadow-sm"
            title="AI Prompt Studio"
          >
            <Wand2 className="h-4 w-4" />
          </button>

          {/* AI News Button */}
          <button
            onClick={onOpenNewsModal}
            className="h-8 w-8 rounded-full border border-border bg-surface hover:bg-surface-2 grid place-items-center text-muted-foreground hover:text-foreground hover:border-primary/40 transition-all shadow-sm"
            title="Live AI News"
          >
            <Newspaper className="h-4 w-4" />
          </button>

          {/* AI IDEs Explorer Button */}
          <button
            onClick={onOpenIDEsModal}
            className="h-8 w-8 rounded-full border border-border bg-surface hover:bg-surface-2 grid place-items-center text-muted-foreground hover:text-emerald-400 hover:border-emerald-400/40 transition-all shadow-sm"
            title="AI IDEs Explorer (A–Z)"
          >
            <Terminal className="h-4 w-4" />
          </button>

          {/* AI Roles Explorer Button */}
          <button
            onClick={onOpenRolesModal}
            className="h-8 w-8 rounded-full border border-border bg-surface hover:bg-surface-2 grid place-items-center text-muted-foreground hover:text-foreground hover:border-primary/40 transition-all shadow-sm"
            title="AI Roles (A–Z)"
          >
            <Briefcase className="h-4 w-4" />
          </button>

          {/* AI Learning Notes Button (?) */}
          <button
            onClick={onOpenNotesModal}
            className="h-8 w-8 rounded-full border border-border bg-surface hover:bg-surface-2 grid place-items-center text-muted-foreground hover:text-foreground hover:border-primary/40 transition-all shadow-sm"
            title="AI Learning Notes"
          >
            <HelpCircle className="h-4 w-4" />
          </button>

          {/* About Creator Button */}
          <button
            onClick={onOpenAboutModal}
            className="h-8 w-8 rounded-full border border-border bg-surface hover:bg-surface-2 grid place-items-center text-muted-foreground hover:text-foreground hover:border-primary/40 transition-all shadow-sm"
            title="About Creator"
          >
            <Icon3DAbout className="h-5 w-5" />
          </button>

          {/* Light / Dark Mode Toggle (Desktop & Mobile Topbar) */}
          <button
            onClick={onToggleTheme}
            className="h-8 w-8 rounded-full border border-border bg-surface hover:bg-surface-2 grid place-items-center text-muted-foreground hover:text-foreground transition-all shadow-sm"
            title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-primary" />
            )}
          </button>

          {/* Desktop Only Buttons (Real 3D Icon Only with Tooltip) */}
          <div className="hidden md:flex items-center gap-2">
            {/* AI Lab Terminal Launcher Button */}
            <button
              onClick={onOpenAILabModal}
              className="h-8 w-8 rounded-full grid place-items-center border border-primary/40 bg-primary/10 hover:bg-primary/20 text-primary-glow transition-all shadow-[0_0_12px_rgba(52,199,89,0.25)]"
              title="Launch AI & GPU Experimentation Lab"
            >
              <Icon3DAILab className="h-5 w-5" />
            </button>

            {/* Leaderboard Button */}
            <button
              onClick={onOpenLeaderboardModal}
              className="h-8 w-8 rounded-full grid place-items-center border border-yellow-500/30 bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-400 transition-all shadow-[0_0_10px_rgba(234,179,8,0.2)]"
              title="View Global AI Learners Leaderboard"
            >
              <Icon3DLeaderboard className="h-5 w-5" />
            </button>

            {/* Schedule Daily Learning Button */}
            <button
              onClick={onOpenScheduleModal}
              className="h-8 w-8 rounded-full grid place-items-center border border-blue-500/30 bg-blue-500/10 hover:bg-blue-500/20 text-blue-300 transition-all shadow-[0_0_10px_rgba(66,133,244,0.2)]"
              title="Add 30-min Daily AI Study Slot to Google Calendar"
            >
              <Icon3DCalendar className="h-5 w-5" />
            </button>
          </div>

          {/* Google Sign In / Profile Avatar (ALWAYS ON TOPBAR FOR ALL SCREEN SIZES) */}
          {currentUser ? (
            <div className="flex items-center gap-1.5 pl-0.5">
              <button
                onClick={onOpenSettingsModal}
                className="flex items-center gap-1.5 p-1 pr-2 rounded-full border border-border bg-surface/80 hover:bg-surface-2 transition group"
                title={`Signed in as ${userDisplayName} — Open Settings`}
              >
                {userAvatar ? (
                  <img
                    src={userAvatar}
                    alt={userDisplayName}
                    className="w-6 h-6 rounded-full object-cover border border-primary/40"
                  />
                ) : (
                  <div className="w-6 h-6 rounded-full bg-primary/20 border border-primary/40 text-primary-glow text-[10px] font-bold grid place-items-center uppercase">
                    {userDisplayName.slice(0, 1)}
                  </div>
                )}
                <span className="hidden md:inline text-xs font-medium text-foreground max-w-[85px] truncate">
                  {userDisplayName}
                </span>
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuthModal}
              className="h-8 w-8 rounded-full border border-border/80 bg-surface hover:bg-surface-2 grid place-items-center text-foreground font-semibold hover:border-primary/50 shadow-sm transition active:scale-95"
              title="Sign in with Google"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
            </button>
          )}

          {/* Integrated Battery Indicator with Percentage INSIDE Battery */}
          <div
            className="relative flex items-center"
            title={`${pct}% roadmap completed`}
          >
            <div className="relative w-12 sm:w-14 h-6 rounded-[6px] border border-emerald-500/50 p-[1.5px] flex items-center bg-black/60 shadow-[0_0_8px_rgba(52,199,89,0.2)] overflow-hidden">
              {/* Fill Bar */}
              <div
                className="h-full rounded-[3px] bg-gradient-to-r from-emerald-500 via-teal-400 to-primary transition-all duration-500 opacity-60"
                style={{ width: `${Math.max(pct, 5)}%` }}
              />
              {/* Text INSIDE Battery Body */}
              <span className="absolute inset-0 grid place-items-center font-mono text-[10px] font-extrabold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,1)] tabular-nums pointer-events-none">
                {pct}%
              </span>
            </div>
            {/* Battery Terminal Tip */}
            <div className="w-[2.5px] h-3 bg-emerald-500/70 rounded-r-[1.5px] ml-[1px]" />
          </div>
        </div>
      </div>
    </header>
  );
}

const BENEFITS_ROW_1 = [
  { title: "14-Level AI Roadmap", sub: "Structured from OS basics to Agents", tag: "ROADMAP" },
  { title: "AI Study Studio", sub: "Overview, Quiz, Flashcards & Mindmaps", tag: "STUDIO" },
  { title: "Live Python AI-Lab", sub: "Run code directly in your browser", tag: "LAB" },
];

const BENEFITS_ROW_2 = [
  { title: "YouTube + Wiki + Tutor", sub: "Curated resources on every topic", tag: "LEARN" },
  { title: "Cloud Progress Sync", sub: "Save streaks & earn certificates", tag: "SYNC" },
  { title: "583+ Curated Topics", sub: "Production-grade ML & LLM systems", tag: "TOPICS" },
];

const BENEFITS_ROW_3 = [
  { title: "Multi-Provider AI", sub: "Gemini, Claude, DeepSeek & OpenAI", tag: "ROUTER" },
  { title: "100% Free Forever", sub: "Built for serious AI engineers", tag: "OPEN" },
  { title: "Daily Consistency", sub: "Track goals & build momentum", tag: "STREAK" },
];

function BenefitsMarquee() {
  const rows = [
    { items: [...BENEFITS_ROW_1, ...BENEFITS_ROW_1, ...BENEFITS_ROW_1], reverse: false },
    { items: [...BENEFITS_ROW_2, ...BENEFITS_ROW_2, ...BENEFITS_ROW_2], reverse: true },
    { items: [...BENEFITS_ROW_3, ...BENEFITS_ROW_3, ...BENEFITS_ROW_3], reverse: false },
  ];

  return (
    <div className="relative w-full overflow-hidden border-y border-border/60 bg-surface/40 backdrop-blur-md py-4 space-y-3 select-none">
      {rows.map((row, rIdx) => (
        <div
          key={rIdx}
          className={`${row.reverse ? "animate-marquee-reverse" : "animate-marquee"} flex items-center gap-4`}
        >
          {row.items.map((benefit, idx) => (
            <div
              key={idx}
              className="relative w-64 shrink-0 p-[1.5px] rounded-2xl overflow-hidden shadow-[0_0_20px_rgba(52,199,89,0.15)]"
            >
              {/* Rotating Rainbow Border Glow */}
              <div className="absolute -inset-[100%] animate-[spin_4s_linear_infinite] bg-[conic-gradient(from_0deg,#ff0080,#ff8c00,#34C759,#00d2ff,#7928ca,#ff0080)] pointer-events-none" />
              <div className="relative z-10 w-full h-full p-3 rounded-[14.5px] bg-[#070e0b]/95 backdrop-blur-xl flex items-start gap-3">
                <div className="h-9 w-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 grid place-items-center text-emerald-400 shrink-0">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <span className="inline-block px-1.5 py-0.5 rounded text-[8px] font-mono font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-300 mb-1">
                    {benefit.tag}
                  </span>
                  <h4 className="font-display font-bold text-xs text-white truncate">
                    {benefit.title}
                  </h4>
                  <p className="text-[10px] text-neutral-400 truncate mt-0.5">
                    {benefit.sub}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

const RADIAL_PROVIDERS = [
  {
    name: "Gemini 2.5 Flash",
    angle: -90,
    color: "border-blue-500/35 hover:border-blue-400/70",
    logoUrl: "https://cdn.simpleicons.org/googlegemini/4285F4",
  },
  {
    name: "Claude 3.7 Sonnet",
    angle: -30,
    color: "border-amber-500/35 hover:border-amber-400/70",
    logoUrl: "https://cdn.simpleicons.org/anthropic/D97757",
  },
  {
    name: "DeepSeek R1",
    angle: 30,
    color: "border-cyan-500/35 hover:border-cyan-400/70",
    logoUrl: "https://cdn.simpleicons.org/deepseek/38BDF8",
  },
  {
    name: "OpenAI GPT-4o",
    angle: 90,
    color: "border-emerald-500/35 hover:border-emerald-400/70",
    logoUrl: "https://api.iconify.design/simple-icons/openai.svg?color=%2310A37F",
  },
  {
    name: "Meta Llama",
    angle: 150,
    color: "border-blue-500/35 hover:border-blue-400/70",
    logoUrl: "https://api.iconify.design/simple-icons/meta.svg?color=%230668E1",
  },
  {
    name: "Hugging Face",
    angle: 210,
    color: "border-amber-400/35 hover:border-amber-300/70",
    logoUrl: "https://api.iconify.design/simple-icons/huggingface.svg?color=%23FFD21E",
  },
];

function CobaltGlassFallback() {
  const [gaze, setGaze] = useState({ x: 4, y: -2 });
  const [blink, setBlink] = useState(false);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 18;
      const ny = (e.clientY / window.innerHeight - 0.5) * 14;
      setGaze({ x: nx, y: ny });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    const blinkId = setInterval(() => {
      setBlink(true);
      setTimeout(() => setBlink(false), 140);
    }, 3200);
    return () => {
      window.removeEventListener("pointermove", onMove);
      clearInterval(blinkId);
    };
  }, []);

  return (
    <div className="relative w-full h-full rounded-full bg-black flex items-center justify-center overflow-hidden select-none">
      {/* Outer Glass Sphere Rim */}
      <div className="relative w-[82%] h-[82%] rounded-full border-2 border-white/80 shadow-[0_0_25px_rgba(255,255,255,0.25),inset_0_0_20px_rgba(255,255,255,0.18)] flex items-center justify-center overflow-hidden">
        {/* Top-Right Studio Specular Highlights */}
        <div className="absolute top-3 right-6 w-10 h-2 rounded-full bg-white/90 rotate-[28deg] blur-[0.5px] pointer-events-none" />
        <div className="absolute top-6 right-4 w-5 h-1.5 rounded-full bg-white/80 rotate-[42deg] blur-[0.5px] pointer-events-none" />

        {/* Cobalt Blue 3D Sphere */}
        <div
          className="relative w-[62%] h-[62%] rounded-full shadow-[inset_-10px_-12px_24px_rgba(0,0,40,0.75),inset_8px_8px_18px_rgba(140,160,255,0.55),0_0_25px_rgba(20,0,246,0.5)] flex items-center justify-center transition-transform duration-100 ease-out"
          style={{
            background: "radial-gradient(circle at 35% 30%, #6366f1 0%, #1400F6 55%, #09006b 100%)",
            transform: `translate(${gaze.x * 0.35}px, ${gaze.y * 0.35}px)`,
          }}
        >
          {/* Two Pill Eyes following cursor */}
          <div
            className="flex items-center gap-2.5 transition-transform duration-75 ease-out"
            style={{ transform: `translate(${gaze.x}px, ${gaze.y}px)` }}
          >
            <div
              className={`w-2.5 rounded-full bg-[#F3F2F8] shadow-[0_0_8px_rgba(255,255,255,0.8)] transition-all duration-100 ${
                blink ? "h-0.5" : "h-6"
              }`}
            />
            <div
              className={`w-2.5 rounded-full bg-[#F3F2F8] shadow-[0_0_8px_rgba(255,255,255,0.8)] transition-all duration-100 ${
                blink ? "h-0.5" : "h-6"
              }`}
            />
          </div>
        </div>

        {/* Lower Frosted Glass Half + Tilted Seam */}
        <div
          className="absolute inset-x-0 bottom-0 h-[48%] bg-gradient-to-b from-white/20 via-white/10 to-white/25 backdrop-blur-[3px] border-t-2 border-white/85 pointer-events-none"
          style={{ transform: "rotate(-12deg) scale(1.15)", transformOrigin: "center" }}
        />
      </div>
    </div>
  );
}

function DiagonalCurtainReveal() {
  const [countdown, setCountdown] = useState<number | null>(null);
  const [isOpening, setIsOpening] = useState(false);
  const [isGone, setIsGone] = useState(() => {
    try {
      const last = parseInt(localStorage.getItem("scg_curtain_last_entered_at") || "0", 10);
      return last > 0 && Date.now() - last < 30 * 60 * 1000;
    } catch {
      return false;
    }
  });
  const isDetonating = countdown !== null;
  const [now, setNow] = useState(() => new Date());
  const [hasWebGL] = useState(() => {
    try {
      const c = document.createElement("canvas");
      return !!(c.getContext("webgl") || c.getContext("experimental-webgl"));
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (isGone) return;
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, [isGone]);

  if (isGone) return null;

  const handleOpen = () => {
    if (isDetonating || isOpening) return;
    try {
      localStorage.setItem("scg_curtain_last_entered_at", String(Date.now()));
    } catch {}
    setCountdown(3);
    setTimeout(() => setCountdown(2), 1000);
    setTimeout(() => setCountdown(1), 2000);
    setTimeout(() => {
      setCountdown(null);
      setIsOpening(true);
      window.dispatchEvent(new Event("scg-curtain-opened"));
      setTimeout(() => setIsGone(true), 950);
    }, 3000);
  };

  const ease = "transition-transform duration-[900ms] ease-[cubic-bezier(0.77,0,0.175,1)] will-change-transform";

  return (
    <div
      onClick={handleOpen}
      className={`fixed inset-0 z-[150] overflow-hidden select-none cursor-pointer ${
        isOpening ? "pointer-events-none" : ""
      }`}
    >
      {/* SVG Fibre-Tear Turbulence Filter for Jagged Paper-Rip Edges */}
      <svg className="hidden">
        <defs>
          <filter id="fibre-tear-edge">
            <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="4" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="18" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>

      {/* Top Triangle (Fibre-Torn Edge) */}
      <div
        style={{ clipPath: "polygon(0 0, 100% 0, 50% 50%)", filter: "url(#fibre-tear-edge)" }}
        className={`absolute -inset-3 bg-[#050b08] ${ease} ${isOpening ? "-translate-y-full" : "translate-y-0"}`}
      />
      {/* Bottom Triangle (Fibre-Torn Edge) */}
      <div
        style={{ clipPath: "polygon(0 100%, 100% 100%, 50% 50%)", filter: "url(#fibre-tear-edge)" }}
        className={`absolute -inset-3 bg-[#050b08] ${ease} ${isOpening ? "translate-y-full" : "translate-y-0"}`}
      />
      {/* Left Triangle (Fibre-Torn Edge) */}
      <div
        style={{ clipPath: "polygon(0 0, 50% 50%, 0 100%)", filter: "url(#fibre-tear-edge)" }}
        className={`absolute -inset-3 bg-[#07100c] ${ease} ${isOpening ? "-translate-x-full" : "translate-x-0"}`}
      />
      {/* Right Triangle (Fibre-Torn Edge) */}
      <div
        style={{ clipPath: "polygon(100% 0, 100% 100%, 50% 50%)", filter: "url(#fibre-tear-edge)" }}
        className={`absolute -inset-3 bg-[#07100c] ${ease} ${isOpening ? "translate-x-full" : "translate-x-0"}`}
      />

      {/* Glowing X-Cut Diagonal Laser Seams */}
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className={`absolute inset-0 w-full h-full pointer-events-none transition-opacity duration-300 ${
          isOpening ? "opacity-0" : "opacity-100"
        }`}
      >
        <line x1="0" y1="0" x2="100" y2="100" stroke="rgba(52,199,89,0.35)" strokeWidth="0.25" />
        <line x1="100" y1="0" x2="0" y2="100" stroke="rgba(52,199,89,0.35)" strokeWidth="0.25" />
      </svg>

      {/* Explosion Shockwave, Flash & Full-Screen White Smoke */}
      {isOpening && (
        <div className="fixed inset-0 pointer-events-none z-30 flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0 bg-white/85 backdrop-blur-md animate-[pulse_0.9s_ease-out_1] opacity-0" />
          <div className="w-[45vw] h-[45vw] rounded-full bg-white/95 blur-3xl animate-[ping_0.85s_cubic-bezier(0,0,0.2,1)_1] opacity-0" />
          <div className="absolute w-[75vw] h-[75vw] rounded-full bg-white/75 blur-[90px] animate-[ping_1s_cubic-bezier(0,0,0.2,1)_1] opacity-0" />
          <div className="absolute w-72 h-72 rounded-full border-4 border-white/90 shadow-[0_0_100px_rgba(255,255,255,0.95)] animate-[ping_0.7s_cubic-bezier(0,0,0.2,1)_1] opacity-0" />
        </div>
      )}

      {/* Center Seal Trigger */}
      <div
        className={`absolute inset-0 flex flex-col items-center justify-center transition-all duration-500 ${
          isOpening ? "opacity-0 scale-[2.2]" : "opacity-100 scale-100"
        }`}
      >
        <div
          className={`relative group flex flex-col items-center gap-3 ${
            isDetonating ? "animate-[pulse_0.12s_ease-in-out_infinite] scale-110" : ""
          }`}
        >
          <div
            className={`relative w-56 h-56 sm:w-64 sm:h-64 rounded-full overflow-hidden transition-all duration-150 ${
              isDetonating
                ? "shadow-[0_0_90px_rgba(239,68,68,0.95)] ring-4 ring-red-500/90 brightness-150"
                : "shadow-[0_0_60px_rgba(20,0,246,0.35)] group-hover:scale-105"
            }`}
          >
            {hasWebGL ? <CobaltSprite /> : <CobaltGlassFallback />}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none z-10">
              {isDetonating ? (
                <div className="font-mono text-5xl sm:text-6xl font-black text-red-400 drop-shadow-[0_0_20px_rgba(239,68,68,0.95)] tabular-nums">
                  {countdown}
                </div>
              ) : (
                <div className="font-mono text-xl sm:text-2xl font-bold tracking-wider text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] tabular-nums">
                  {now
                    .toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                      second: "2-digit",
                      hour12: true,
                    })
                    .replace(/\s?(AM|PM)$/i, "")}
                </div>
              )}
            </div>
          </div>
          <div className="px-4 py-1.5 rounded-full bg-black/80 border border-emerald-500/40 backdrop-blur-xl text-xs font-mono font-bold uppercase tracking-[0.25em] text-emerald-300 shadow-lg">
            Tap to Enter
          </div>
        </div>
      </div>
    </div>
  );
}

function SmartCanvasClockRouter() {
  const [now, setNow] = useState(() => new Date());
  const [isTickSoundOn, setIsTickSoundOn] = useState(true);
  const [isClockVisible, setIsClockVisible] = useState(true);
  const clockAudioRef = useRef<HTMLAudioElement | null>(null);
  const clockContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const el = clockContainerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsClockVisible(entry.isIntersecting);
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const audio = clockAudioRef.current;
    if (!audio) return;
    if (!isTickSoundOn || !isClockVisible) {
      audio.pause();
      return;
    }
    audio.volume = 0.6;
    const tryPlay = () => {
      if (isTickSoundOn && isClockVisible && audio.paused) {
        audio.play().catch(() => {});
      }
    };
    tryPlay();
    window.addEventListener("scg-curtain-opened", tryPlay);
    window.addEventListener("pointerdown", tryPlay, { once: true });
    window.addEventListener("keydown", tryPlay, { once: true });
    return () => {
      window.removeEventListener("scg-curtain-opened", tryPlay);
      window.removeEventListener("pointerdown", tryPlay);
      window.removeEventListener("keydown", tryPlay);
    };
  }, [isTickSoundOn, isClockVisible]);

  const toggleTickSound = (e: React.MouseEvent) => {
    e.stopPropagation();
    const audio = clockAudioRef.current;
    if (!audio) return;
    if (isTickSoundOn && !audio.paused) {
      audio.pause();
      setIsTickSoundOn(false);
    } else {
      audio.volume = 0.6;
      setIsTickSoundOn(true);
      audio.play().catch((err) => {
        console.warn("Clock audio play failed:", err);
      });
    }
  };

  const seconds = now.getSeconds();
  const minutes = now.getMinutes() + seconds / 60;
  const hours = (now.getHours() % 12) + minutes / 60;

  const secDeg = seconds * 6;
  const minDeg = minutes * 6;
  const hourDeg = hours * 30;

  return (
    <div ref={clockContainerRef} className="relative w-[360px] h-[360px] sm:w-[430px] sm:h-[430px] flex items-center justify-center select-none">
      {/* Ambient Emerald Halo */}
      <div className="absolute inset-8 rounded-full bg-emerald-500/10 blur-[65px] pointer-events-none" />

      {/* Outer Luxury Watch Bezel + Subtle Rotating Orbital Ring */}
      <div className="absolute inset-1 rounded-full border border-white/10 bg-[#050a08]/75 backdrop-blur-2xl shadow-[0_0_80px_rgba(52,199,89,0.16),inset_0_1px_1px_rgba(255,255,255,0.12)] pointer-events-none" />
      <div className="absolute inset-4 rounded-full border border-dashed border-emerald-400/20 animate-[spin_40s_linear_infinite] pointer-events-none" />

      {/* Precision Dial Ticks + Connecting Beams + Real-Time Clock Hands */}
      <svg viewBox="0 0 200 200" className="absolute inset-0 w-full h-full pointer-events-none z-10">
        {/* 60 Watch Dial Ticks */}
        {Array.from({ length: 60 }).map((_, i) => {
          const isHour = i % 5 === 0;
          return (
            <line
              key={i}
              x1="100"
              y1="14"
              x2="100"
              y2={isHour ? "21" : "17"}
              stroke={isHour ? "rgba(52,199,89,0.55)" : "rgba(255,255,255,0.14)"}
              strokeWidth={isHour ? "1.6" : "0.7"}
              strokeLinecap="round"
              transform={`rotate(${i * 6} 100 100)`}
            />
          );
        })}

        {/* Subtle Radial Connection Lines to Providers */}
        {RADIAL_PROVIDERS.map((p) => (
          <line
            key={`beam-${p.name}`}
            x1="100"
            y1="100"
            x2="100"
            y2="30"
            stroke="rgba(52,199,89,0.15)"
            strokeWidth="0.7"
            strokeDasharray="2 3"
            transform={`rotate(${p.angle + 90} 100 100)`}
          />
        ))}

        {/* Hour Hand */}
        <line
          x1="100"
          y1="100"
          x2="100"
          y2="56"
          stroke="#ffffff"
          strokeWidth="3.2"
          strokeLinecap="round"
          transform={`rotate(${hourDeg} 100 100)`}
        />
        {/* Minute Hand */}
        <line
          x1="100"
          y1="100"
          x2="100"
          y2="36"
          stroke="#34C759"
          strokeWidth="2.2"
          strokeLinecap="round"
          transform={`rotate(${minDeg} 100 100)`}
        />
        {/* Second Hand */}
        <line
          x1="100"
          y1="106"
          x2="100"
          y2="27"
          stroke="#2dd4bf"
          strokeWidth="1.1"
          strokeLinecap="round"
          transform={`rotate(${secDeg} 100 100)`}
        />
      </svg>

      {/* Center Smart Canvas Hub */}
      <div className="relative z-20 w-24 h-24 rounded-2xl border border-emerald-400/45 bg-gradient-to-b from-[#0d1914] to-[#050a08] backdrop-blur-2xl shadow-[0_0_40px_rgba(52,199,89,0.3),inset_0_1px_1px_rgba(255,255,255,0.2)] flex flex-col items-center justify-center gap-1 text-center">
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-400 via-emerald-500 to-teal-500 grid place-items-center text-black shadow-[0_0_15px_rgba(52,199,89,0.6)]">
          <Zap className="h-4 w-4 stroke-[2.5]" />
        </div>
        <span className="text-[10px] font-display font-bold tracking-wide text-white leading-tight">
          Smart Canvas
        </span>
        <button
          onClick={toggleTickSound}
          title={isTickSoundOn ? "Mute Clock Tick" : "Play Clock Tick Sound"}
          className="px-2 py-0.5 rounded-full bg-white/10 hover:bg-emerald-500/25 border border-white/15 text-[8px] font-mono text-emerald-300 cursor-pointer transition-colors"
        >
          {isTickSoundOn ? "🔊 TICK ON" : "🔇 TICK OFF"}
        </button>
        <audio ref={clockAudioRef} src={`${import.meta.env.BASE_URL}clock-ticking.mp3`} loop preload="auto" />
      </div>

      {/* Surrounding Luxury Glass AI Provider Logo Nodes */}
      {RADIAL_PROVIDERS.map((p) => {
        const rad = (p.angle * Math.PI) / 180;
        const radius = 142;
        const x = Math.cos(rad) * radius;
        const y = Math.sin(rad) * radius;
        const clockDeg = (p.angle + 90 + 360) % 360;
        const diff = Math.abs(((secDeg - clockDeg + 540) % 360) - 180);
        const isActive = diff <= 18;

        return (
          <div
            key={p.name}
            title={p.name}
            style={{ transform: `translate(${x}px, ${y}px)` }}
            className={`absolute z-20 flex items-center justify-center transition-all duration-300 cursor-pointer ${
              isActive ? "scale-115 z-30" : "hover:scale-110"
            }`}
          >
            <div
              className={`w-12 h-12 rounded-2xl border bg-[#070e0b]/95 backdrop-blur-2xl grid place-items-center transition-all duration-300 ${
                isActive
                  ? "border-emerald-400 shadow-[0_0_28px_rgba(52,199,89,0.7),inset_0_1px_0_rgba(255,255,255,0.3)]"
                  : `shadow-[0_8px_24px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.16)] ${p.color}`
              }`}
            >
              <img src={p.logoUrl} alt={p.name} className="w-6 h-6 object-contain" />
            </div>
            <span
              className={`absolute top-full mt-1.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full text-[9px] font-mono font-bold whitespace-nowrap bg-black/90 border border-emerald-400/50 text-emerald-300 shadow-sm transition-all duration-300 ${
                isActive ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-1 pointer-events-none"
              }`}
            >
              {p.name}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function Hero({
  done,
  pct,
  completedLevels,
  lastCheckedAt,
  onOpenAboutModal,
  onOpenNotesModal,
  onOpenRolesModal,
  onOpenIDEsModal,
  onOpenNewsModal,
  onOpenMockInterview,
  onOpenPromptStudio,
}: {
  done: number;
  pct: number;
  completedLevels: number;
  lastCheckedAt: string | null;
  onOpenAboutModal: () => void;
  onOpenNotesModal: () => void;
  onOpenRolesModal: () => void;
  onOpenIDEsModal: () => void;
  onOpenNewsModal: () => void;
  onOpenMockInterview: () => void;
  onOpenPromptStudio: () => void;
}) {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <img
          src={heroImg}
          alt=""
          width={1920}
          height={1080}
          className="h-full w-full object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/50 via-background/85 to-background" />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 pt-10 pb-16 sm:pt-14 sm:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-8 items-center">
          {/* Left Column: Heading, Description & Stats */}
          <div className="lg:col-span-7 text-left space-y-5">
            {/* Pill Badge */}
            <div className="inline-flex items-center gap-2.5 rounded-full border border-primary/30 bg-primary/10 px-3.5 py-1.5 backdrop-blur-md shadow-[0_0_15px_-3px_oklch(0.72_0.16_160/0.3)]">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-primary-glow">
                Expert Edition · 14 Levels · {TOTAL_TOPICS}+ Topics
              </span>
            </div>

            {/* Main Headline */}
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.25rem] font-bold leading-[1.08] tracking-tight text-white drop-shadow-sm">
              The complete <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">AI &amp; ML</span> roadmap.
              <span className="block mt-1 font-normal text-muted-foreground/90 text-2xl sm:text-3xl leading-snug">
                From zero to shipping production agents.
              </span>
            </h1>

            {/* Subtext description */}
            <p className="text-sm sm:text-base text-foreground/80 leading-relaxed font-sans max-w-xl">
              A guided journey across Python, classical ML, deep learning, LLMs, RAG,
              autonomous agents, and enterprise AI systems. Track every topic with built-in AI Study Studio.
            </p>

            {/* Curator link button */}
            <div className="flex items-center gap-2 pt-1">
              <span className="font-mono text-xs text-muted-foreground">Curated by</span>
              <button
                onClick={onOpenAboutModal}
                className="text-primary-glow font-medium text-xs bg-primary/10 hover:bg-primary/20 px-3 py-1 rounded-full border border-primary/30 transition-all inline-flex items-center gap-1.5 group"
              >
                <span>Manikandan</span>
                <span className="text-[10px] text-muted-foreground group-hover:text-primary transition">
                  (View Profile →)
                </span>
              </button>
            </div>

            {/* Quick Stat Highlights */}
            <div className="pt-2 grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-w-xl">
              <Stat label="Total topics" value={TOTAL_TOPICS} icon={<Target className="h-4 w-4" />} />
              <Stat label="Completed" value={done} icon={<Check className="h-4 w-4" />} accent />
              <Stat
                label="Levels cleared"
                value={`${completedLevels}/15`}
                icon={<Trophy className="h-4 w-4" />}
              />
              <Stat label="Progress" value={`${pct}%`} icon={<Flame className="h-4 w-4" />} accent />
            </div>
          </div>

          {/* Right Column: Radial Smart Canvas Analog Clock + AI Providers */}
          <div className="lg:col-span-5 flex flex-col justify-center items-center gap-3">
            <SmartCanvasClockRouter />
            <p className="text-[10px] font-mono uppercase tracking-widest text-emerald-300/80 text-center">
              Don&apos;t waste your time · Build daily consistency
            </p>
            {lastCheckedAt && (
              <div className="mt-2.5 flex justify-center">
                <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-950/30 px-3 py-1 text-[11px] font-medium text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>
                    Curriculum Verified Up-to-Date • Last checked:{" "}
                    {new Date(lastCheckedAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function Stat({
  label,
  value,
  icon,
  accent,
}: {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  accent?: boolean;
}) {
  return (
    <div className={`rounded-xl border p-4 glass ${accent ? "border-primary/40 shadow-glow" : ""}`}>
      <div className="flex items-center gap-2 text-muted-foreground text-xs">
        {icon}
        <span className="font-mono uppercase tracking-wider">{label}</span>
      </div>
      <div className={`mt-2 font-display text-2xl font-semibold ${accent ? "text-gradient" : ""}`}>
        {value}
      </div>
    </div>
  );
}

function Showcase() {
  const items = [
    {
      img: iconFoundation,
      title: "Strong foundation",
      body: "OS, terminal, Git, Python — built like a real engineer.",
      badge: "Levels 00-01",
      topics: "61 Topics",
    },
    {
      img: iconML,
      title: "Deep ML intuition",
      body: "From regression and forests to transformers and attention.",
      badge: "Levels 02-05",
      topics: "102 Topics",
    },
    {
      img: iconAgent,
      title: "Production agents",
      body: "RAG, MCP, multi-agent orchestration, observability, scale.",
      badge: "Levels 06-14",
      topics: "420 Topics",
    },
  ];
  return (
    <section className="mx-auto max-w-6xl px-4 sm:px-5 -mt-4 pb-10">
      <div className="grid sm:grid-cols-3 gap-3.5 sm:gap-4">
        {items.map((it, i) => (
          <div
            key={i}
            className="glass rounded-2xl p-4 sm:p-5 shadow-card hover:border-primary/40 transition-all group flex flex-row sm:flex-col items-center sm:items-start gap-4 sm:gap-0"
          >
            {/* 3D Icon Box */}
            <div className="h-16 w-16 sm:h-20 sm:w-20 shrink-0 sm:-mt-1 sm:mb-3 grid place-items-center rounded-xl bg-gradient-to-br from-primary/15 to-accent/10 border border-primary/20 group-hover:shadow-glow group-hover:scale-105 transition-all">
              <img
                src={it.img}
                alt=""
                width={64}
                height={64}
                className="h-12 w-12 sm:h-16 sm:w-16 object-contain"
                loading="lazy"
              />
            </div>

            {/* Content filling the empty space */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-mono text-[9px] px-2 py-0.5 rounded-full bg-primary/10 text-primary-glow border border-primary/25 font-bold uppercase">
                  {it.badge}
                </span>
                <span className="font-mono text-[10px] text-muted-foreground font-semibold">
                  {it.topics}
                </span>
              </div>
              <h3 className="font-display text-base sm:text-lg font-bold text-foreground leading-snug">
                {it.title}
              </h3>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                {it.body}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Controls({
  filter,
  setFilter,
  query,
  setQuery,
  onReset,
}: {
  filter: Filter;
  setFilter: (f: Filter) => void;
  query: string;
  setQuery: (q: string) => void;
  onReset: () => void;
}) {
  const filters: { id: Filter; label: string; icon?: React.ReactNode }[] = [
    { id: "all", label: "All" },
    { id: "pending", label: "Pending" },
    { id: "done", label: "Done" },
    { id: "lab", label: "🧪 AI Lab" },
    { id: "new", label: "New" },
    { id: "abbrev", label: "Abbreviations" },
  ];
  return (
    <div
      id="roadmap"
      className="sticky top-14 z-30 -mx-5 px-5 py-3 bg-background/85 backdrop-blur-md border-b border-border"
    >
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <input
            id="roadmap-search-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search topics... (Ctrl+K)"
            className="w-full h-9 pl-9 pr-3 rounded-full bg-surface border border-border text-sm placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition"
          />
        </div>
        <div className="flex gap-1.5">
          {filters.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`h-9 px-3.5 rounded-full text-xs font-medium border transition ${
                filter === f.id
                  ? "bg-primary text-primary-foreground border-primary shadow-glow"
                  : "bg-surface border-border text-muted-foreground hover:text-foreground hover:border-border-strong"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <button
          onClick={onReset}
          className="ml-auto h-9 px-3.5 rounded-full text-xs font-medium border border-border bg-surface text-muted-foreground hover:text-destructive hover:border-destructive/50 transition inline-flex items-center gap-1.5"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset
        </button>
      </div>
    </div>
  );
}

function LevelCard({
  lvl,
  lIdx,
  state,
  open,
  setOpen,
  onToggle,
  onAskAi,
  onOpenLab,
  onWatchVideo,
  onOpenWiki,
  onOpenMock,
  filter,
  query,
  isLocked = false,
  isPrereqLocked = false,
  prereqLevelName,
}: {
  lvl: Level;
  lIdx: number;
  state: Record<string, boolean>;
  open: boolean;
  setOpen: (b: boolean) => void;
  onToggle: (k: string) => void;
  onAskAi: (topicName: string, sectionName: string) => void;
  onOpenLab?: (topicName: string) => void;
  filter: Filter;
  query: string;
  isLocked?: boolean;
  isPrereqLocked?: boolean;
  prereqLevelName?: string;
}) {
  const Icon = ICONS[lvl.icon];
  const totals = useMemo(() => {
    const all = lvl.sections.flatMap((s) => s.topics.map((tp) => keyFor(lIdx, s.name, tp.name)));
    return { total: all.length, done: all.filter((k) => state[k]).length };
  }, [lvl, lIdx, state]);
  const pct = totals.total ? Math.round((totals.done / totals.total) * 100) : 0;
  const hasNew = lvl.sections.some((s) => s.topics.some((tp) => tp.isNew));
  const status = totals.done === 0 ? "empty" : totals.done === totals.total ? "done" : "progress";
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [showMap, setShowMap] = useState(false);

  const handleCopy = (
    e: React.MouseEvent,
    topicName: string,
    sectionName: string,
    key: string,
  ) => {
    e.stopPropagation();
    const prompt = `Explain "${topicName}" in detail specifically in the context of Artificial Intelligence, Machine Learning, and Modern System Engineering.

Roadmap Context:
- Level: L${lIdx.toString().padStart(2, "0")} - ${lvl.short}
- Section: ${sectionName}
- Topic: ${topicName}

Please cover:
1. Core intuition & fundamentals (why it matters for AI/ML).
2. How AI systems, models, or data pipelines utilize this under the hood.
3. Real-world AI engineering use-case or code snippet/architecture example.
4. Key interview concepts or common pitfalls when deploying production AI systems.`;

    navigator.clipboard.writeText(prompt);
    setCopiedKey(key);
    setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 1500);
  };

  return (
    <li className="rounded-2xl border border-border bg-card shadow-card overflow-hidden transition-all hover:border-border-strong">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-4 p-4 sm:p-5 text-left"
      >
        <div
          className={`relative h-12 w-12 shrink-0 rounded-xl grid place-items-center border ${
            status === "done"
              ? "bg-gradient-to-br from-primary/30 to-primary/10 border-primary/50 shadow-glow"
              : status === "progress"
                ? "bg-gradient-to-br from-primary/15 to-accent/10 border-primary/30"
                : "bg-surface-2 border-border"
          }`}
        >
          <Icon
            className={`h-5 w-5 ${status === "empty" ? "text-muted-foreground" : "text-primary"}`}
            strokeWidth={2}
          />
          {status === "done" && (
            <div className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-primary grid place-items-center">
              <Check className="h-2.5 w-2.5 text-primary-foreground" strokeWidth={3} />
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              L{lIdx.toString().padStart(2, "0")}
            </span>
            <h2 className="font-display text-base sm:text-lg font-semibold truncate">
              {lvl.short}
            </h2>
            {hasNew && (
              <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-amber/15 text-amber border border-amber/30">
                updated
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 truncate">{lvl.tagline}</p>
          <div className="mt-2.5 flex items-center gap-3">
            <div className="h-1 flex-1 max-w-[200px] rounded-full bg-muted overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-primary to-primary-glow transition-all"
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
              {totals.done}/{totals.total}
            </span>
          </div>
        </div>

        {isLocked ? (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-2 border border-border text-muted-foreground shrink-0 text-xs font-mono">
            <Lock className="h-3.5 w-3.5 text-amber" />
            <span className="hidden sm:inline text-amber text-[11px] font-sans">Locked</span>
          </div>
        ) : isPrereqLocked ? (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-2/80 border border-border/80 text-muted-foreground shrink-0 text-xs font-mono">
            <Lock className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="hidden sm:inline text-[11px] font-sans text-muted-foreground">Prerequisite Needed</span>
          </div>
        ) : (
          <div className="flex items-center gap-2 shrink-0">
            <span
              role="button"
              tabIndex={0}
              onClick={(e) => {
                e.stopPropagation();
                setShowMap(true);
              }}
              title="View Visual Learning Map"
              className="px-2.5 py-1 rounded-full bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-[10px] font-mono font-bold text-emerald-300 transition-colors"
            >
              🗺️ Map
            </span>
            <ChevronDown
              className={`h-5 w-5 text-muted-foreground transition-transform shrink-0 ${open ? "rotate-180" : ""}`}
            />
          </div>
        )}
      </button>

      {/* Interactive Level Learning Map Modal */}
      {showMap && (
        <div
          onClick={() => setShowMap(false)}
          className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg max-h-[85vh] overflow-y-auto rounded-3xl border border-emerald-500/35 bg-[#070e0b]/95 p-6 shadow-[0_0_60px_rgba(52,199,89,0.25)] space-y-5"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400">
                  L{lIdx.toString().padStart(2, "0")} · Visual Learning Map
                </span>
                <h3 className="font-display font-bold text-lg text-white">{lvl.short}</h3>
              </div>
              <button
                onClick={() => setShowMap(false)}
                className="px-3 py-1 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-mono text-white cursor-pointer"
              >
                ✕ Close
              </button>
            </div>

            <div className="flex flex-col items-center space-y-2 py-2">
              {/* Flowchart START Node */}
              <div className="px-4 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-400 text-xs font-mono font-bold text-emerald-300 shadow-[0_0_15px_rgba(52,199,89,0.3)]">
                START · L{lIdx.toString().padStart(2, "0")}
              </div>

              {lvl.sections.map((sec, sIdx) => {
                const secDone = sec.topics.filter((tp) => state[keyFor(lIdx, sec.name, tp.name)]).length;
                const isSecDone = secDone === sec.topics.length && sec.topics.length > 0;
                return (
                  <div key={sec.name} className="w-full flex flex-col items-center">
                    {/* Flowchart Arrow Connector */}
                    <div className="flex flex-col items-center my-1">
                      <div className="w-[2px] h-4 bg-emerald-400/60" />
                      <span className="text-emerald-400 text-xs leading-none">▼</span>
                    </div>

                    {/* Flowchart Process Box */}
                    <div
                      className={`w-full p-3.5 rounded-2xl border transition-colors ${
                        isSecDone
                          ? "border-emerald-400/60 bg-emerald-500/10"
                          : "border-white/15 bg-white/[0.03]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-300">
                          Step {sIdx + 1} · {sec.name}
                        </span>
                        <span className="text-[10px] font-mono text-neutral-300 shrink-0">
                          {secDone}/{sec.topics.length}
                        </span>
                      </div>

                      {/* Branched Topic Nodes */}
                      <div className="flex flex-wrap gap-1.5">
                        {sec.topics.map((t) => {
                          const tDone = !!state[keyFor(lIdx, sec.name, t.name)];
                          return (
                            <span
                              key={t.name}
                              className={`px-2 py-0.5 rounded-md text-[10px] font-mono border ${
                                tDone
                                  ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-200"
                                  : "bg-black/40 border-white/10 text-neutral-300"
                              }`}
                            >
                              {tDone ? "✓ " : ""}
                              {t.name}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Flowchart END Node */}
              <div className="flex flex-col items-center my-1">
                <div className="w-[2px] h-4 bg-emerald-400/60" />
                <span className="text-emerald-400 text-xs leading-none">▼</span>
              </div>
              <div className="px-4 py-1.5 rounded-full bg-gradient-to-r from-emerald-400 to-teal-500 text-black text-xs font-mono font-bold shadow-[0_0_20px_rgba(52,199,89,0.5)]">
                LEVEL MASTERED ★
              </div>
            </div>
          </div>
        </div>
      )}

      {open && (
        <div className="relative border-t border-border px-4 sm:px-5 py-5 space-y-5 bg-surface/40">
          {/* Journey Track Blur Overlay when previous level not completed */}
          {isPrereqLocked && (
            <div className="absolute inset-0 z-20 backdrop-blur-[6px] bg-background/60 flex flex-col items-center justify-center p-6 text-center animate-in fade-in duration-300">
              <div className="max-w-md p-5 rounded-2xl border border-border bg-card/95 shadow-2xl space-y-3">
                <div className="h-10 w-10 mx-auto rounded-full bg-primary/10 border border-primary/30 grid place-items-center text-primary">
                  <Lock className="h-5 w-5" />
                </div>
                <h4 className="font-display font-bold text-foreground text-base">
                  Prerequisite Level Required
                </h4>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Journey Track mode is ON. Complete all topics in{" "}
                  <span className="font-semibold text-primary-glow">{prereqLevelName || "previous level"}</span>{" "}
                  to unlock this stage, or switch off Journey Track in Settings.
                </p>
                <div className="pt-1 flex items-center justify-center gap-2">
                  <span className="font-mono text-[10px] text-muted-foreground bg-surface-2 px-2.5 py-1 rounded-full border border-border">
                    Journey Track: Active
                  </span>
                </div>
              </div>
            </div>
          )}
          {lvl.sections.map((section) => {
            const filtered = section.topics.filter((tp) => {
              const k = keyFor(lIdx, section.name, tp.name);
              const isDone = !!state[k];
              if (filter === "done" && !isDone) return false;
              if (filter === "pending" && isDone) return false;
              if (filter === "new" && !tp.isNew) return false;
              if (filter === "lab" && !getLabForTopic(tp.name)) return false;
              if (query && !tp.name.toLowerCase().includes(query)) return false;
              return true;
            });
            if (!filtered.length) return null;
            return (
              <div key={section.name}>
                <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground mb-2.5">
                  {section.name}
                </div>
                <div className="flex flex-wrap gap-2">
                  {filtered.map((tp) => {
                    const k = keyFor(lIdx, section.name, tp.name);
                    const isDone = !!state[k];
                    const isCopied = copiedKey === k;
                    const matchedLab = getLabForTopic(tp.name);
                    return (
                      <button
                        key={k}
                        onClick={() => onToggle(k)}
                        className={`group inline-flex items-center gap-1.5 text-xs sm:text-[13px] pl-3 pr-2 py-1.5 rounded-full border transition-all ${
                          isDone
                            ? "bg-primary/15 border-primary/50 text-primary-glow shadow-[0_0_0_1px_oklch(0.72_0.16_160/0.2)]"
                            : tp.isNew
                              ? "bg-amber/10 border-amber/40 text-amber hover:bg-amber/20"
                              : "bg-surface-2 border-border text-foreground/85 hover:border-primary/40 hover:text-foreground"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full transition ${
                            isDone ? "bg-primary" : tp.isNew ? "bg-amber" : "bg-muted-foreground/40"
                          }`}
                        />
                        <span>{tp.name}</span>
                        {isDone && <Check className="h-3 w-3 ml-0.5 text-primary" strokeWidth={3} />}
                        
                        {/* 🧪 Run in AI-LAB Trigger Button (Appears only on coding/hands-on topics!) */}
                        {matchedLab && onOpenLab && (
                          <span
                            role="button"
                            tabIndex={0}
                            title={`Run "${matchedLab.title}" in AI-LAB`}
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenLab(tp.name);
                            }}
                            className="ml-1 p-1 rounded-full bg-amber/15 hover:bg-amber/30 text-amber transition-all shadow-xs"
                          >
                            <FlaskConical className="h-3 w-3" />
                          </span>
                        )}

                        {/* 📺 In-App YouTube Tutorial Player */}
                        <button
                          type="button"
                          title={`Watch video tutorial on "${tp.name}"`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onWatchVideo?.(tp.name);
                          }}
                          className="ml-0.5 p-1 rounded-full hover:bg-rose-500/20 text-muted-foreground hover:text-rose-400 transition-all opacity-80 hover:opacity-100"
                        >
                          <Youtube className="h-3 w-3" />
                        </button>

                        {/* 🌐 In-App Wikipedia Reader */}
                        <button
                          type="button"
                          title={`Read Wikipedia article on "${tp.name}"`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenWiki?.(tp.name);
                          }}
                          className="p-1 rounded-full hover:bg-blue-500/20 text-muted-foreground hover:text-blue-400 transition-all opacity-80 hover:opacity-100"
                        >
                          <Globe className="h-3 w-3" />
                        </button>

                        {/* 🎤 Topic AI Mock Interview */}
                        <button
                          type="button"
                          title={`Mock Interview on "${tp.name}"`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenMock?.(tp.name);
                          }}
                          className="p-1 rounded-full hover:bg-purple-500/20 text-muted-foreground hover:text-purple-400 transition-all opacity-80 hover:opacity-100"
                        >
                          <Mic className="h-3 w-3" />
                        </button>

                        <span
                          role="button"
                          tabIndex={0}
                          title="Explain with AI Tutor & Ask Doubts"
                          onClick={(e) => {
                            e.stopPropagation();
                            onAskAi(tp.name, section.name);
                          }}
                          className="p-1 rounded-full hover:bg-primary/20 text-muted-foreground hover:text-primary transition-all opacity-80 hover:opacity-100"
                        >
                          <Sparkles className="h-3 w-3 text-primary-glow" />
                        </span>
                        <span
                          role="button"
                          tabIndex={0}
                          title="Copy AI study prompt to clipboard"
                          onClick={(e) => handleCopy(e, tp.name, section.name, k)}
                          className={`p-1 rounded-full hover:bg-white/10 active:scale-90 transition-all text-muted-foreground hover:text-foreground ${
                            isCopied ? "text-primary opacity-100" : "opacity-80 hover:opacity-100"
                          }`}
                        >
                          {isCopied ? (
                            <Check className="h-3 w-3 text-primary animate-in fade-in zoom-in" strokeWidth={2.5} />
                          ) : (
                            <Copy className="h-3 w-3" strokeWidth={2} />
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </li>
  );
}

function Footer({
  onOpenLegal,
  onOpenAbout,
  onOpenFeedback,
}: {
  onOpenLegal: (type: LegalDocType) => void;
  onOpenAbout: () => void;
  onOpenFeedback: () => void;
}) {
  return (
    <footer className="md:fixed md:bottom-0 md:inset-x-0 md:z-0 border-t border-border bg-surface/95 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12">
        {/* Top Tier: Brand & Mission */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-border">
          {/* Col 1: Brand Info */}
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center gap-2.5">
              <div className="h-7 w-7 rounded-xl bg-gradient-to-br from-emerald-400 via-primary to-cyan-500 grid place-items-center shadow-[0_0_12px_rgba(52,199,89,0.4)] border border-white/20">
                <Zap className="h-4 w-4 text-black stroke-[2.5]" />
              </div>
              <span className="font-display font-bold text-base text-foreground tracking-tight">
                Smart Canvas Grow
              </span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              The premier autonomous 14-level AI engineering &amp; systems architecture roadmap. Built for real engineering mastery.
            </p>
            <div className="pt-1">
              <span className="font-mono text-[10px] text-primary-glow bg-primary/10 border border-primary/25 px-2.5 py-1 rounded-full">
                Curated by Manikandan
              </span>
            </div>
          </div>

          {/* Col 2: Engineering Ecosystem */}
          <div className="space-y-2.5 text-xs">
            <h4 className="font-mono text-[11px] uppercase tracking-wider text-foreground font-semibold">
              Ecosystem &amp; Labs
            </h4>
            <ul className="space-y-2 text-muted-foreground">
              <li>
                <button
                  onClick={() => onOpenLegal("safety")}
                  className="hover:text-primary transition flex items-center gap-1.5"
                >
                  <Cpu className="h-3.5 w-3.5 text-primary" /> Colab GPU Cloud Tunnel
                </button>
              </li>
              <li>
                <button
                  onClick={() => onOpenLegal("safety")}
                  className="hover:text-primary transition flex items-center gap-1.5"
                >
                  <KeyRound className="h-3.5 w-3.5 text-amber" /> BYOK Multi-LLM Studio
                </button>
              </li>
              <li>
                <button
                  onClick={onOpenAbout}
                  className="hover:text-primary transition flex items-center gap-1.5"
                >
                  <Sparkles className="h-3.5 w-3.5 text-emerald-400" /> Creator Vision &amp; Architecture
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Compliance & Legal */}
          <div className="space-y-2.5 text-xs">
            <h4 className="font-mono text-[11px] uppercase tracking-wider text-foreground font-semibold">
              Legal &amp; Support
            </h4>
            <ul className="space-y-2 text-muted-foreground">
              <li>
                <button
                  onClick={() => onOpenLegal("terms")}
                  className="hover:text-foreground transition"
                >
                  Terms &amp; Conditions
                </button>
              </li>
              <li>
                <button
                  onClick={() => onOpenLegal("privacy")}
                  className="hover:text-foreground transition"
                >
                  Privacy Policy (Zero Data Selling)
                </button>
              </li>
              <li>
                <button
                  onClick={() => onOpenLegal("restrictions")}
                  className="hover:text-amber transition font-medium"
                >
                  Platform Restrictions
                </button>
              </li>
              <li>
                <button
                  onClick={onOpenFeedback}
                  className="text-primary hover:text-primary-glow font-medium transition flex items-center gap-1.5 pt-0.5"
                >
                  <MessageSquare className="h-3 w-3" /> Share Feedback / Report Bug
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: User Safety Notice Banner */}
          <div className="space-y-2.5 text-xs">
            <h4 className="font-mono text-[11px] uppercase tracking-wider text-rose-400 font-semibold flex items-center gap-1.5">
              <ShieldAlert className="h-3.5 w-3.5 text-rose-400" /> Important Safety Notice
            </h4>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              Your API keys and Cloudflare tunnels run client-side. Never execute untrusted scripts or share private Colab tokens publicly.
            </p>
            <button
              onClick={() => onOpenLegal("safety")}
              className="text-[11px] text-rose-400 hover:text-rose-300 font-semibold underline underline-offset-2 transition"
            >
              Read full user safety &amp; GPU guidelines →
            </button>
          </div>
        </div>

        {/* Bottom Tier: Copyright & Local Storage notice */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <span>© 2026 Smart Canvas Grow. All rights reserved.</span>
          </div>
          <div className="flex items-center gap-3 font-mono text-[11px]">
            <span>Status: Operational (Local + Cloud Sync)</span>
            <span>•</span>
            <span>v2.4 Production Standard</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

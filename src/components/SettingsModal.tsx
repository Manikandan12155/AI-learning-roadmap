import React from "react";
import {
  X,
  Settings,
  User,
  Compass,
  KeyRound,
  Sparkles,
  LogOut,
  Moon,
  Sun,
  ChevronRight,
} from "lucide-react";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: any;
  journeyTrack: boolean;
  onToggleJourneyTrack: () => void;
  onOpenKeysModal: () => void;
  hasApiKey: boolean;
  activeProviderName: string | null;
  onOpenAuthModal: () => void;
  onOpenAILabModal: () => void;
  onOpenPromptStudio?: () => void;
  onSignOut: () => void;
  theme: "dark" | "light";
  onToggleTheme: () => void;
  completedTopicsCount: number;
  totalTopicsCount: number;
}

export function SettingsModal({
  isOpen,
  onClose,
  currentUser,
  journeyTrack,
  onToggleJourneyTrack,
  onOpenKeysModal,
  hasApiKey,
  activeProviderName,
  onOpenAuthModal,
  onOpenAILabModal,
  onOpenPromptStudio,
  onSignOut,
  theme,
  onToggleTheme,
  completedTopicsCount,
  totalTopicsCount,
}: SettingsModalProps) {
  if (!isOpen) return null;

  const userDisplayName =
    currentUser?.user_metadata?.full_name ||
    currentUser?.user_metadata?.name ||
    currentUser?.email?.split("@")[0] ||
    "Guest Explorer";

  const progressPct = totalTopicsCount > 0 ? Math.round((completedTopicsCount / totalTopicsCount) * 100) : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-2xl rounded-2xl border border-border bg-card shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-5 py-4 bg-muted/30">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-primary/15 border border-primary/30 flex items-center justify-center text-primary">
              <Settings className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-foreground">Settings</h2>
              <p className="text-xs text-muted-foreground">Manage your account, appearance &amp; AI tools</p>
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

        {/* Windows-style Card Grid */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Profile Card */}
          <div className="rounded-xl border border-border bg-muted/20 p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center text-primary overflow-hidden">
                {currentUser?.user_metadata?.avatar_url ? (
                  <img src={currentUser.user_metadata.avatar_url} alt={userDisplayName} className="h-full w-full object-cover" />
                ) : (
                  <User className="h-5 w-5" />
                )}
              </div>
              <div>
                <p className="text-sm font-bold text-foreground">{userDisplayName}</p>
                <p className="text-xs text-muted-foreground">
                  {currentUser?.email || "Not signed in"} • {completedTopicsCount}/{totalTopicsCount} topics ({progressPct}%)
                </p>
              </div>
            </div>
            {currentUser ? (
              <button
                onClick={() => {
                  onSignOut();
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-500/30 bg-red-500/10 text-xs font-semibold text-red-400 hover:bg-red-500/20 transition"
              >
                <LogOut className="h-3.5 w-3.5" /> Sign Out
              </button>
            ) : (
              <button
                onClick={() => {
                  onClose();
                  onOpenAuthModal();
                }}
                className="px-3.5 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90 transition"
              >
                Sign In
              </button>
            )}
          </div>

          {/* 2-Column Settings Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Appearance Card */}
            <button
              onClick={onToggleTheme}
              className="text-left rounded-xl border border-border bg-muted/20 hover:bg-muted/40 hover:border-primary/40 p-4 transition flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
                  {theme === "dark" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
                </div>
                <div>
                  <p className="text-xs font-bold text-foreground">Appearance</p>
                  <p className="text-[11px] text-muted-foreground">
                    Current: {theme === "dark" ? "Dark Mode" : "Light Mode"}
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-semibold text-primary">Switch</span>
            </button>

            {/* Battle Pass Journey Card */}
            <button
              onClick={onToggleJourneyTrack}
              className="text-left rounded-xl border border-border bg-muted/20 hover:bg-muted/40 hover:border-primary/40 p-4 transition flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                  <Compass className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-foreground">Battle Pass Track</p>
                  <p className="text-[11px] text-muted-foreground">
                    {journeyTrack ? "Visible on home" : "Hidden"}
                  </p>
                </div>
              </div>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  journeyTrack ? "bg-emerald-500/20 text-emerald-400" : "bg-muted text-muted-foreground"
                }`}
              >
                {journeyTrack ? "ON" : "OFF"}
              </span>
            </button>

            {/* AI API Keys Card */}
            <button
              onClick={() => {
                onClose();
                onOpenKeysModal();
              }}
              className="text-left rounded-xl border border-border bg-muted/20 hover:bg-muted/40 hover:border-primary/40 p-4 transition flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-lg bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                  <KeyRound className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-foreground">AI API Keys</p>
                  <p className="text-[11px] text-muted-foreground">
                    {hasApiKey ? `Active: ${activeProviderName || "Configured"}` : "Not configured"}
                  </p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </button>

            {/* AI Lab Card */}
            <button
              onClick={() => {
                onClose();
                onOpenAILabModal();
              }}
              className="text-left rounded-xl border border-border bg-muted/20 hover:bg-muted/40 hover:border-primary/40 p-4 transition flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-lg bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-foreground">AI Study Lab</p>
                  <p className="text-[11px] text-muted-foreground">Open interactive coding labs</p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </button>
            {/* AI Prompt Studio Card */}
            {onOpenPromptStudio && (
              <button
                onClick={() => {
                  onClose();
                  onOpenPromptStudio();
                }}
                className="text-left rounded-xl border border-border bg-muted/20 hover:bg-muted/40 hover:border-primary/40 p-4 transition flex items-center justify-between gap-3 sm:col-span-2"
              >
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                    <Sparkles className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-foreground">AI Prompt Studio</p>
                    <p className="text-[11px] text-muted-foreground">Score &amp; enhance your prompts with live AI</p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

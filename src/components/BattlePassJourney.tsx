import { Trophy, Lock, Check, Sparkles } from "lucide-react";
import avatarTier1 from "@/assets/animal-tier-1.jpg";
import avatarTier2 from "@/assets/animal-tier-2.jpg";
import avatarTier3 from "@/assets/animal-tier-3.jpg";
import avatarTier4 from "@/assets/animal-tier-4.jpg";

interface BattlePassJourneyProps {
  completedTopicsCount: number;
  totalTopicsCount: number;
  onOpenCertificateModal?: () => void;
}

interface ChestReward {
  level: number;
  topicsNeeded: number;
  title: string;
  guardianName: string;
  badge: string;
  tierName: string;
  rewardType: "bronze" | "silver" | "gold" | "master";
  avatarImg: string;
}

const REWARD_CHESTS: ChestReward[] = [
  {
    level: 1,
    topicsNeeded: 61,
    title: "Cyber Fox",
    guardianName: "Cyber Fennec Fox",
    badge: "Foundations & Python",
    tierName: "AI Practitioner",
    rewardType: "bronze",
    avatarImg: avatarTier1,
  },
  {
    level: 5,
    topicsNeeded: 163,
    title: "Neural Leopard",
    guardianName: "Neural Snow Leopard",
    badge: "Math, ML & Deep Learning",
    tierName: "GenAI Specialist",
    rewardType: "silver",
    avatarImg: avatarTier2,
  },
  {
    level: 9,
    topicsNeeded: 264,
    title: "Alpha Wolf",
    guardianName: "Armored Silver Wolf",
    badge: "GenAI, Agents & AI Apps",
    tierName: "Autonomous Agents",
    rewardType: "gold",
    avatarImg: avatarTier3,
  },
  {
    level: 15,
    topicsNeeded: 583,
    title: "Apex Dragon",
    guardianName: "Apex Dragon-Lion King",
    badge: "Master Diploma + Glossary",
    tierName: "Principal AI Systems",
    rewardType: "master",
    avatarImg: avatarTier4,
  },
];

export function BattlePassJourney({
  completedTopicsCount,
  totalTopicsCount,
  onOpenCertificateModal,
}: BattlePassJourneyProps) {
  const maxTrackTopics = totalTopicsCount || 583;
  const trackPercentage = Math.min(
    Math.round((completedTopicsCount / maxTrackTopics) * 100),
    100
  );

  return (
    <section className="w-full my-6 sm:my-8 rounded-3xl border border-emerald-500/25 bg-gradient-to-b from-[#0b1410]/95 via-[#070d0b]/95 to-[#050807] p-4 sm:p-6 shadow-[0_12px_40px_rgba(0,0,0,0.65)] relative overflow-hidden">
      {/* Subtle Ambient Glow */}
      <div className="absolute -top-20 left-1/4 w-72 h-36 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -top-20 right-1/4 w-72 h-36 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-amber-400 to-yellow-600 grid place-items-center shadow-[0_0_20px_rgba(245,158,11,0.35)] border border-amber-200/40 shrink-0">
            <Trophy className="h-5 w-5 text-black fill-current" strokeWidth={2.5} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-display text-base sm:text-lg font-extrabold tracking-wide text-white uppercase">
                AI Engineering Journey
              </h3>
              <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/35 uppercase">
                {trackPercentage}% Complete
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-neutral-400">
              Clear topics across levels to unlock verifiable certificates &amp; claim your guardians.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-2 bg-black/50 border border-white/10 px-3 py-1.5 rounded-xl">
            <span className="text-sm">💎</span>
            <div className="font-mono text-xs">
              <span className="font-bold text-cyan-400">{completedTopicsCount}</span>
              <span className="text-neutral-500"> / {maxTrackTopics}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Unified Overall Progress Bar */}
      <div className="mt-4 mb-5">
        <div className="h-2 w-full rounded-full bg-white/[0.06] border border-white/10 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-cyan-400 to-amber-400 transition-all duration-500"
            style={{ width: `${Math.max(trackPercentage, 2)}%` }}
          />
        </div>
      </div>

      {/* Even 4-Column Milestone Grid (No awkward empty gaps) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {REWARD_CHESTS.map((chest, idx) => {
          const isClaimed = completedTopicsCount >= chest.topicsNeeded;
          const prevTopics = idx === 0 ? 0 : REWARD_CHESTS[idx - 1].topicsNeeded;
          const isNextGoal = !isClaimed && completedTopicsCount >= prevTopics;
          const remaining = Math.max(0, chest.topicsNeeded - completedTopicsCount);
          const cardProgress = Math.min(
            100,
            Math.max(0, Math.round((completedTopicsCount / chest.topicsNeeded) * 100))
          );

          return (
            <div
              key={chest.title}
              className={`relative rounded-2xl p-[1px] transition-all ${
                isClaimed
                  ? "bg-gradient-to-br from-emerald-400/60 via-teal-400/25 to-emerald-500/40 shadow-[0_0_24px_-8px_rgba(16,185,129,0.45)]"
                  : isNextGoal
                  ? "bg-gradient-to-br from-amber-400/60 via-cyan-400/30 to-emerald-400/40 shadow-[0_0_24px_-8px_rgba(245,158,11,0.35)]"
                  : "bg-white/10 opacity-80 hover:opacity-100"
              }`}
            >
              <div className="h-full rounded-[15px] bg-[#09110e]/95 p-3.5 flex flex-col justify-between gap-3">
                {/* Top Status Pill */}
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] text-neutral-400 uppercase tracking-wider">
                    Tier {idx + 1} · {chest.topicsNeeded} Topics
                  </span>
                  {isClaimed ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-[10px] font-bold text-emerald-300">
                      <Check className="h-3 w-3" /> Claimed
                    </span>
                  ) : isNextGoal ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-[10px] font-bold text-amber-300">
                      <Sparkles className="h-3 w-3" /> {remaining} Left
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-medium text-neutral-400">
                      <Lock className="h-3 w-3" /> Locked
                    </span>
                  )}
                </div>

                {/* Guardian Avatar + Info */}
                <div className="flex items-center gap-3">
                  <div
                    className={`relative h-14 w-14 rounded-xl overflow-hidden border shrink-0 ${
                      isClaimed
                        ? "border-emerald-400/60"
                        : isNextGoal
                        ? "border-amber-400/60"
                        : "border-white/15 grayscale-[40%]"
                    }`}
                  >
                    <img
                      src={chest.avatarImg}
                      alt={chest.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-display font-bold text-sm text-white truncate">
                      {chest.title}
                    </h4>
                    <div className="text-[11px] font-medium text-emerald-300/90 truncate">
                      {chest.tierName}
                    </div>
                    <p className="text-[10px] text-neutral-400 truncate mt-0.5">
                      {chest.badge}
                    </p>
                  </div>
                </div>

                {/* Mini Milestone Progress */}
                <div className="space-y-1">
                  <div className="h-1.5 w-full rounded-full bg-white/[0.06] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isClaimed
                          ? "bg-emerald-400"
                          : isNextGoal
                          ? "bg-amber-400"
                          : "bg-neutral-600"
                      }`}
                      style={{ width: `${cardProgress}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

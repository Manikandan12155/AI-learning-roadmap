import React, { useState } from "react";
import { X, Sparkles, Mail, Instagram, MessageCircle, Linkedin } from "lucide-react";
import heroCharacter from "@/assets/hero-character-tight.png";

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AboutModal({ isOpen, onClose }: AboutModalProps) {
  const [activeContact, setActiveContact] = useState<
    "mail" | "instagram" | "whatsapp" | "linkedin" | null
  >("linkedin");

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl rounded-2xl border border-border/80 bg-card shadow-2xl overflow-hidden flex flex-col md:flex-row">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-3.5 right-3.5 z-20 h-7 w-7 rounded-full border border-border bg-surface/80 hover:bg-surface-2 grid place-items-center text-muted-foreground hover:text-foreground transition"
        >
          <X className="h-4 w-4" />
        </button>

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
      </div>
    </div>
  );
}


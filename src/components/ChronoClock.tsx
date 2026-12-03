import { useEffect, useMemo, useState } from "react";

interface ChronoClockProps {
  className?: string;
}

const PIVOT_X = 368;
const PIVOT_Y = 360;
const DIAL_R = 108;

// Deterministic PRNG so starfield & particles match across renders
function mulberry32(seed: number) {
  let a = seed;
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeArc(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? "0" : "1";
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y}`;
}

export function ChronoClock({ className = "" }: ChronoClockProps) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 50);
    return () => clearInterval(id);
  }, []);

  const seconds = now.getSeconds() + now.getMilliseconds() / 1000;
  const minutes = now.getMinutes() + seconds / 60;
  const hours = (now.getHours() % 12) + minutes / 60;

  const secAngle = seconds * 6;
  const minAngle = minutes * 6;
  const hourAngle = hours * 30;

  // Precompute stars, outer particles, and segmented ticks deterministically
  const { dialStars, outerParticles, bezelTicks, outerAmberSegs, outerBlueTicks, rightDots } =
    useMemo(() => {
      const rand = mulberry32(20261203);

      const stars = Array.from({ length: 140 }, () => {
        const angle = rand() * Math.PI * 2;
        const dist = Math.sqrt(rand()) * (DIAL_R - 6);
        return {
          x: PIVOT_X + Math.cos(angle) * dist,
          y: PIVOT_Y + Math.sin(angle) * dist,
          r: rand() * 1.4 + 0.4,
          color: rand() > 0.78 ? "#FFD077" : rand() > 0.4 ? "#C4F7FF" : "#008BFF",
          opacity: rand() * 0.65 + 0.35,
        };
      });

      const particles = Array.from({ length: 85 }, () => {
        const angle = rand() * Math.PI * 2;
        const dist = 175 + rand() * 165;
        return {
          x: PIVOT_X + Math.cos(angle) * dist,
          y: PIVOT_Y + Math.sin(angle) * dist,
          r: rand() * 2.4 + 0.6,
          color: rand() > 0.62 ? "#FF9B2A" : rand() > 0.25 ? "#00CFFF" : "#FFF8E1",
          opacity: rand() * 0.6 + 0.2,
        };
      });

      const bTicks = Array.from({ length: 120 }, (_, i) => i * 3);
      const amberSegs = Array.from({ length: 18 }, (_, i) => -58 + i * 5.2);
      const blueTicks = Array.from({ length: 48 }, (_, i) => -115 + i * 2.5);
      const rDots = Array.from({ length: 12 }, (_, i) => 55 + i * 6.5);

      return {
        dialStars: stars,
        outerParticles: particles,
        bezelTicks: bTicks,
        outerAmberSegs: amberSegs,
        outerBlueTicks: blueTicks,
        rightDots: rDots,
      };
    }, []);

  const flares = [
    { x: 360, y: 197, r: 34, color: "#FFF8E1" },
    { x: 470, y: 235, r: 30, color: "#FFD077" },
    { x: 234, y: 360, r: 24, color: "#C4F7FF" },
    { x: 270, y: 483, r: 34, color: "#FFF8E1" },
    { x: 540, y: 411, r: 22, color: "#FFD077" },
    { x: 300, y: 85, r: 16, color: "#008BFF" },
  ];

  return (
    <div
      className={`relative aspect-square w-full max-w-[460px] rounded-full overflow-visible bg-transparent select-none ${className}`}
    >
      <svg
        viewBox="85 80 566 566"
        className="h-full w-full drop-shadow-[0_0_40px_rgba(0,207,255,0.18)]"
        role="img"
        aria-label="Live Chrono Time-Travel Clock"
      >
        <defs>
          <radialGradient id="bg-vignette" cx="50%" cy="50%" r="52%">
            <stop offset="0%" stopColor="#06446B" stopOpacity="0.28" />
            <stop offset="65%" stopColor="#08090B" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#08090B" stopOpacity="1" />
          </radialGradient>

          <radialGradient id="dial-navy-grad" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#06446B" stopOpacity="0.7" />
            <stop offset="70%" stopColor="#03142A" />
            <stop offset="100%" stopColor="#020B18" />
          </radialGradient>

          <radialGradient id="flare-halo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFF8E1" stopOpacity="0.95" />
            <stop offset="35%" stopColor="#FFD077" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#08090B" stopOpacity="0" />
          </radialGradient>

          <clipPath id="dial-clip">
            <circle cx={PIVOT_X} cy={PIVOT_Y} r={DIAL_R} />
          </clipPath>
        </defs>

        {/* Transparent stage so Hero video shines through cleanly */}

        {/* Layer 1: Circuit traces & distant particles */}
        <g stroke="#008BFF" strokeWidth="1" opacity="0.42" fill="none">
          <path d="M 40 310 H 125 L 145 290 H 190" />
          <path d="M 55 395 H 140 L 160 415 H 195" />
          <path d="M 555 280 H 610 L 630 260 H 695" />
          <path d="M 545 430 H 620 L 645 455 H 705" />
          <path d="M 290 75 V 125 L 310 145" strokeDasharray="3 4" />
          <path d="M 455 595 V 645 L 435 665" strokeDasharray="2 5" />
        </g>
        <g>
          <circle cx="190" cy="290" r="2.5" fill="#FF9B2A" />
          <circle cx="555" cy="280" r="2.5" fill="#FF9B2A" />
          <circle cx="195" cy="415" r="2" fill="#00CFFF" />
          <circle cx="545" cy="430" r="2" fill="#FFD077" />
        </g>

        {outerParticles.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r={p.r} fill={p.color} opacity={p.opacity} />
        ))}

        {/* Layer 2: Outer instrument rings (asymmetric segmented tracks) */}
        <g fill="none">
          {/* Chunky amber segments on upper-left arc */}
          {outerAmberSegs.map((deg, i) => {
            const p1 = polarToCartesian(PIVOT_X, PIVOT_Y, 218, deg);
            const p2 = polarToCartesian(PIVOT_X, PIVOT_Y, 230, deg);
            const isCoral = i >= 14;
            return (
              <line
                key={i}
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke={isCoral ? "#FF554A" : "#FF9B2A"}
                strokeWidth="4.2"
                strokeLinecap="round"
                opacity={0.88}
              />
            );
          })}

          {/* Dense blue radial ticks on left arc */}
          {outerBlueTicks.map((deg, i) => {
            const p1 = polarToCartesian(PIVOT_X, PIVOT_Y, 204, deg);
            const p2 = polarToCartesian(PIVOT_X, PIVOT_Y, 216, deg);
            return (
              <line
                key={i}
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke="#008BFF"
                strokeWidth="1.6"
                opacity={0.75}
              />
            );
          })}

          {/* Hollow amber dots down the right side */}
          {rightDots.map((deg, i) => {
            const pt = polarToCartesian(PIVOT_X, PIVOT_Y, 222, deg);
            return (
              <circle
                key={i}
                cx={pt.x}
                cy={pt.y}
                r="2.8"
                stroke="#FF9B2A"
                strokeWidth="1.4"
                fill="#08090B"
                opacity={0.85}
              />
            );
          })}

          {/* Curved gold dashes along lower edge */}
          <path
            d={describeArc(PIVOT_X, PIVOT_Y, 218, 138, 212)}
            stroke="#FFD077"
            strokeWidth="3"
            strokeDasharray="6 7"
            opacity="0.7"
          />
          <path
            d={describeArc(PIVOT_X, PIVOT_Y, 196, 20, 125)}
            stroke="#00CFFF"
            strokeWidth="1.5"
            strokeDasharray="10 6"
            opacity="0.55"
          />
        </g>

        {/* Layer 3: Mechanical bezel */}
        <g fill="none">
          <circle cx={PIVOT_X} cy={PIVOT_Y} r="166" stroke="#99511F" strokeWidth="3" opacity="0.85" />
          <circle cx={PIVOT_X} cy={PIVOT_Y} r="158" stroke="#06446B" strokeWidth="8" opacity="0.8" />
          <circle cx={PIVOT_X} cy={PIVOT_Y} r="148" stroke="#99511F" strokeWidth="2" opacity="0.9" />
          <circle cx={PIVOT_X} cy={PIVOT_Y} r="134" stroke="#03142A" strokeWidth="14" opacity="0.95" />

          {/* Cyan & warm metallic bezel reflections */}
          <path
            d={describeArc(PIVOT_X, PIVOT_Y, 158, 285, 355)}
            stroke="#00CFFF"
            strokeWidth="4"
            opacity="0.85"
          />
          <path
            d={describeArc(PIVOT_X, PIVOT_Y, 158, 145, 225)}
            stroke="#00CFFF"
            strokeWidth="3.5"
            opacity="0.8"
          />
          <path
            d={describeArc(PIVOT_X, PIVOT_Y, 162, 15, 78)}
            stroke="#FF9B2A"
            strokeWidth="2.8"
            opacity="0.75"
          />
          <path
            d={describeArc(PIVOT_X, PIVOT_Y, 162, 200, 255)}
            stroke="#FFD077"
            strokeWidth="2"
            opacity="0.65"
          />

          {/* Fine engraved inner bezel ticks */}
          {bezelTicks.map((deg, i) => {
            const p1 = polarToCartesian(PIVOT_X, PIVOT_Y, 118, deg);
            const p2 = polarToCartesian(PIVOT_X, PIVOT_Y, i % 5 === 0 ? 127 : 123, deg);
            return (
              <line
                key={i}
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke={i % 10 === 0 ? "#FFD077" : "#00CFFF"}
                strokeWidth={i % 5 === 0 ? "1.3" : "0.7"}
                opacity={i % 5 === 0 ? 0.85 : 0.45}
              />
            );
          })}

          {/* Screw-like bezel markers */}
          {[0, 90, 180, 315].map((deg, i) => {
            const pt = polarToCartesian(PIVOT_X, PIVOT_Y, 158, deg);
            return (
              <g key={i}>
                <circle cx={pt.x} cy={pt.y} r="5" fill="#08090B" stroke="#99511F" strokeWidth="1.5" />
                <circle cx={pt.x} cy={pt.y} r="1.8" fill="#C4F7FF" />
              </g>
            );
          })}
        </g>

        {/* Layer 4: Clock face (deep navy + clipped starfield + hour markers) */}
        <circle cx={PIVOT_X} cy={PIVOT_Y} r={DIAL_R} fill="url(#dial-navy-grad)" />
        <g clipPath="url(#dial-clip)">
          {/* Luminous cyan nebula clusters */}
          <ellipse cx={PIVOT_X - 30} cy={PIVOT_Y - 25} rx="45" ry="30" fill="#00CFFF" opacity="0.12" />
          <ellipse cx={PIVOT_X + 12} cy={PIVOT_Y + 38} rx="52" ry="26" fill="#008BFF" opacity="0.16" />

          {dialStars.map((s, i) => (
            <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={s.color} opacity={s.opacity} />
          ))}
        </g>
        <circle cx={PIVOT_X} cy={PIVOT_Y} r={DIAL_R} fill="none" stroke="#99511F" strokeWidth="2.5" />

        {/* Slender bronze hour markers */}
        {Array.from({ length: 12 }, (_, i) => i * 30).map((deg, i) => {
          const isCardinal = i % 3 === 0;
          const p1 = polarToCartesian(PIVOT_X, PIVOT_Y, DIAL_R - 4, deg);
          const p2 = polarToCartesian(PIVOT_X, PIVOT_Y, isCardinal ? DIAL_R - 18 : DIAL_R - 13, deg);
          return (
            <line
              key={i}
              x1={p1.x}
              y1={p1.y}
              x2={p2.x}
              y2={p2.y}
              stroke={isCardinal ? "#FFD077" : "#99511F"}
              strokeWidth={isCardinal ? "3" : "2"}
              strokeLinecap="round"
            />
          );
        })}

        {/* Small bronze-outlined square window near 3 o'clock */}
        <g>
          <rect
            x={PIVOT_X + 64}
            y={PIVOT_Y - 8}
            width="18"
            height="16"
            rx="2"
            fill="#03142A"
            stroke="#99511F"
            strokeWidth="1.8"
          />
          <text
            x={PIVOT_X + 73}
            y={PIVOT_Y + 3.5}
            textAnchor="middle"
            fontSize="9"
            fontFamily="monospace"
            fill="#FFD077"
          >
            {String(now.getDate()).padStart(2, "0")}
          </text>
        </g>

        {/* Layer 5: Live rotating hands & central pivot */}
        {/* Hour Hand */}
        <g transform={`rotate(${hourAngle} ${PIVOT_X} ${PIVOT_Y})`}>
          <line
            x1={PIVOT_X}
            y1={PIVOT_Y + 12}
            x2={PIVOT_X}
            y2={PIVOT_Y - 56}
            stroke="#99511F"
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          <line
            x1={PIVOT_X}
            y1={PIVOT_Y + 8}
            x2={PIVOT_X}
            y2={PIVOT_Y - 54}
            stroke="#FFD077"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx={PIVOT_X} cy={PIVOT_Y - 46} r="4.5" fill="#03142A" stroke="#FF9B2A" strokeWidth="1.5" />
        </g>

        {/* Minute Hand */}
        <g transform={`rotate(${minAngle} ${PIVOT_X} ${PIVOT_Y})`}>
          <line
            x1={PIVOT_X}
            y1={PIVOT_Y + 16}
            x2={PIVOT_X}
            y2={PIVOT_Y - 82}
            stroke="#99511F"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <line
            x1={PIVOT_X}
            y1={PIVOT_Y + 12}
            x2={PIVOT_X}
            y2={PIVOT_Y - 80}
            stroke="#FFD077"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <circle cx={PIVOT_X} cy={PIVOT_Y - 70} r="3.5" fill="#03142A" stroke="#00CFFF" strokeWidth="1.4" />
        </g>

        {/* Second Hand */}
        <g transform={`rotate(${secAngle} ${PIVOT_X} ${PIVOT_Y})`}>
          <line
            x1={PIVOT_X}
            y1={PIVOT_Y + 22}
            x2={PIVOT_X}
            y2={PIVOT_Y - 94}
            stroke="#00CFFF"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle cx={PIVOT_X} cy={PIVOT_Y - 94} r="2.5" fill="#FFF8E1" />
        </g>

        {/* Central Pivot */}
        <circle cx={PIVOT_X} cy={PIVOT_Y} r="7.5" fill="#08090B" stroke="#FF9B2A" strokeWidth="2.5" />
        <circle cx={PIVOT_X} cy={PIVOT_Y} r="2.5" fill="#FFD077" />

        {/* Layer 6: Foreground glow & lens flares */}
        {flares.map((f, i) => (
          <g key={i} className="pointer-events-none">
            <circle cx={f.x} cy={f.y} r={f.r} fill="url(#flare-halo)" opacity="0.55" />
            <circle cx={f.x} cy={f.y} r="2.2" fill={f.color} opacity="0.9" />
          </g>
        ))}
      </svg>
    </div>
  );
}

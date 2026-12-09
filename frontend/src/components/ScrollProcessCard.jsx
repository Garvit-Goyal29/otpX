import { useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  EnvelopeIcon,
  KeyIcon,
  ServerIcon,
  ShieldCheckIcon,
  UserPlusIcon,
} from "@heroicons/react/24/outline";

const PROCESS_STEPS = [
  {
    id: "01",
    short: "SMTP",
    title: "Register SMTP",
    endpoint: "/api/registration",
    icon: UserPlusIcon,
    threshold: 0,
    x: 170,
    y: 42,
    labelX: 170,
    labelY: 16,
  },
  {
    id: "02",
    short: "VERIFY",
    title: "Verify Login",
    endpoint: "transporter.verify()",
    icon: ServerIcon,
    threshold: 0.22,
    x: 292,
    y: 130,
    labelX: 304,
    labelY: 106,
  },
  {
    id: "03",
    short: "KEY",
    title: "Issue API Key",
    endpoint: "optx_... issued",
    icon: KeyIcon,
    threshold: 0.45,
    x: 245,
    y: 273,
    labelX: 262,
    labelY: 302,
  },
  {
    id: "04",
    short: "SEND",
    title: "Dispatch OTP",
    endpoint: "/api/send (300s)",
    icon: EnvelopeIcon,
    threshold: 0.68,
    x: 95,
    y: 273,
    labelX: 78,
    labelY: 302,
  },
  {
    id: "05",
    short: "JWT",
    title: "Verified",
    endpoint: "/api/verify -> OK",
    icon: ShieldCheckIcon,
    threshold: 0.9,
    x: 48,
    y: 130,
    labelX: 36,
    labelY: 106,
  },
];

const TICKS = Array.from({ length: 36 }, (_, i) => i * 10);

export default function ScrollProcessCard({ progressValue }) {
  const { scrollYProgress: fallbackProgress } = useScroll();
  const activeMotion = progressValue || fallbackProgress;

  const smooth = useSpring(activeMotion, {
    stiffness: 180,
    damping: 24,
    restDelta: 0.001,
  });

  const ringProgress = useTransform(smooth, [0, 1], [0.03, 1]);
  const orbiterAngle = useTransform(smooth, [0, 1], [0, 360]);
  const tickRotate = useTransform(smooth, [0, 1], [0, 120]);
  const innerRotate = useTransform(smooth, [0, 1], [0, -180]);
  const coreScale = useTransform(smooth, [0, 0.5, 1], [0.97, 1.03, 1.06]);

  const [progress, setProgress] = useState(0);

  useMotionValueEvent(activeMotion, "change", (latest) => {
    setProgress(latest);
  });

  let currentIdx = 0;
  for (let i = 0; i < PROCESS_STEPS.length; i++) {
    if (progress >= PROCESS_STEPS[i].threshold) currentIdx = i;
  }

  const currentStep = PROCESS_STEPS[currentIdx];
  const CurrentIcon = currentStep.icon;
  const isComplete = progress >= 0.9;

  return (
    <div className="relative flex h-[340px] w-full items-center justify-center">
      {/* Soft ambient sphere light on open canvas */}
      <motion.div
        style={{ scale: coreScale }}
        className="pointer-events-none absolute h-60 w-60 rounded-full bg-radial from-stone-200/[0.12] via-zinc-500/[0.04] to-transparent"
      />

      <svg
        width="340"
        height="340"
        viewBox="0 0 340 340"
        fill="none"
        className="relative z-10 overflow-visible"
        aria-hidden="true"
      >
        {/* Rotating outer mechanical ticks */}
        <motion.g
          style={{ rotate: tickRotate, originX: "170px", originY: "170px" }}
        >
          {TICKS.map((deg) => (
            <line
              key={deg}
              x1="170"
              y1="26"
              x2="170"
              y2={deg % 30 === 0 ? "34" : "30"}
              stroke={deg % 30 === 0 ? "#71717a" : "#27272a"}
              strokeWidth={deg % 30 === 0 ? "1.3" : "1"}
              transform={`rotate(${deg} 170 170)`}
            />
          ))}
        </motion.g>

        {/* Base orbital ring */}
        <circle
          cx="170"
          cy="170"
          r="128"
          stroke="#27272a"
          strokeWidth="1.5"
        />

        {/* Scroll-drawn 360 orbital arc */}
        <motion.circle
          cx="170"
          cy="170"
          r="128"
          stroke={isComplete ? "#34d399" : "#fafaf9"}
          strokeWidth="2.75"
          strokeLinecap="round"
          style={{
            pathLength: ringProgress,
            rotate: -90,
            originX: "170px",
            originY: "170px",
          }}
        />

        {/* Counter-rotating sphere rings */}
        <motion.g
          style={{ rotate: innerRotate, originX: "170px", originY: "170px" }}
        >
          <circle
            cx="170"
            cy="170"
            r="92"
            stroke="#52525b"
            strokeWidth="1"
            strokeDasharray="6 6"
          />
          <ellipse
            cx="170"
            cy="170"
            rx="92"
            ry="44"
            stroke="#3f3f46"
            strokeWidth="1.1"
          />
          <ellipse
            cx="170"
            cy="170"
            rx="44"
            ry="92"
            stroke="#3f3f46"
            strokeWidth="1.1"
          />
        </motion.g>

        {/* Spoke beams to each orbital node */}
        {PROCESS_STEPS.map((st, idx) => {
          const active = progress >= st.threshold;
          const isCurrent = idx === currentIdx;
          return (
            <line
              key={st.id}
              x1="170"
              y1="170"
              x2={st.x}
              y2={st.y}
              stroke={
                isCurrent ? "#fafaf9" : active ? "#71717a" : "#27272a"
              }
              strokeWidth={isCurrent ? "1.75" : active ? "1" : "0.75"}
              strokeDasharray={active ? "0" : "3 4"}
            />
          );
        })}

        {/* Orbiting comet dot riding the arc tip */}
        <motion.g
          style={{ rotate: orbiterAngle, originX: "170px", originY: "170px" }}
        >
          <circle
            cx="170"
            cy="42"
            r="10"
            fill={isComplete ? "#34d399" : "#fafaf9"}
            fillOpacity="0.22"
          />
          <circle
            cx="170"
            cy="42"
            r="4.5"
            fill={isComplete ? "#34d399" : "#fafaf9"}
          />
        </motion.g>

        {/* 5 Orbital nodes + crisp labels */}
        {PROCESS_STEPS.map((st, idx) => {
          const active = progress >= st.threshold;
          const isCurrent = idx === currentIdx;
          return (
            <g key={st.id}>
              <circle
                cx={st.x}
                cy={st.y}
                r={isCurrent ? "16" : "13"}
                fill={active ? "#fafaf9" : "#0b0b0c"}
                stroke={
                  isCurrent
                    ? isComplete
                      ? "#34d399"
                      : "#fafaf9"
                    : active
                      ? "#d6d3d1"
                      : "#3f3f46"
                }
                strokeWidth={isCurrent ? "2" : "1.2"}
              />
              <text
                x={st.x}
                y={st.y + 3.5}
                textAnchor="middle"
                className="font-mono text-[9.5px] font-semibold"
                fill={active ? "#09090b" : "#71717a"}
              >
                {st.id}
              </text>
              <text
                x={st.labelX}
                y={st.labelY}
                textAnchor="middle"
                className="font-mono text-[10px] font-medium tracking-wide"
                fill={isCurrent ? "#fafaf9" : active ? "#a1a1aa" : "#52525b"}
              >
                {st.short}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Free-floating Center Sphere */}
      <motion.div
        style={{ scale: coreScale }}
        className="absolute z-20 flex h-[128px] w-[128px] flex-col items-center justify-center rounded-full border border-zinc-700/90 bg-[#0f0f11]/95 px-3 text-center shadow-[0_0_40px_rgba(255,255,255,0.06)] backdrop-blur-xs"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep.id}
            initial={{ opacity: 0, y: 6, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.92 }}
            transition={{ duration: 0.16 }}
            className="flex flex-col items-center gap-1"
          >
            <div className="flex items-center gap-1">
              <CurrentIcon
                className={`h-4 w-4 ${
                  isComplete ? "text-emerald-400" : "text-stone-200"
                }`}
              />
              <span className="font-heading text-xs font-semibold text-stone-100">
                {currentStep.id}
              </span>
            </div>
            <span className="font-heading text-[11.5px] font-medium leading-tight text-zinc-100">
              {currentStep.title}
            </span>
            <span className="font-mono text-[8.5px] leading-tight text-emerald-400/90">
              {currentStep.endpoint}
            </span>
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

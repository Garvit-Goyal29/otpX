import { useEffect } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

const PRIMARY_WAVE_PATHS = [
  "M -80 440 C 220 510, 440 310, 720 355 C 1000 400, 1220 240, 1520 265",
  "M -80 355 C 210 245, 470 465, 740 385 C 1010 305, 1210 390, 1520 295",
  "M -80 415 C 260 475, 490 420, 750 325 C 1010 230, 1240 285, 1520 350",
  "M -80 390 C 200 320, 430 275, 710 375 C 990 475, 1230 330, 1520 250",
  "M -80 440 C 220 510, 440 310, 720 355 C 1000 400, 1220 240, 1520 265",
];

const SECONDARY_WAVE_PATHS = [
  "M -80 365 C 240 295, 480 445, 730 355 C 980 265, 1210 360, 1520 320",
  "M -80 430 C 230 480, 460 325, 720 345 C 980 365, 1220 255, 1520 285",
  "M -80 340 C 250 285, 500 365, 735 410 C 970 455, 1230 295, 1520 245",
  "M -80 410 C 220 435, 470 395, 725 320 C 980 245, 1210 345, 1520 360",
  "M -80 365 C 240 295, 480 445, 730 355 C 980 265, 1210 360, 1520 320",
];

/** Morphing, pointer-reactive emerald wave backdrop with crisp visible lines. */
export default function AuthBackground() {
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 75, damping: 20 });
  const smoothY = useSpring(pointerY, { stiffness: 75, damping: 20 });

  const waveShiftX = useTransform(smoothX, [-1, 1], [-28, 28]);
  const waveShiftY = useTransform(smoothY, [-1, 1], [-18, 18]);
  const counterShiftX = useTransform(smoothX, [-1, 1], [22, -22]);
  const counterShiftY = useTransform(smoothY, [-1, 1], [14, -14]);
  const orbX = useTransform(smoothX, [-1, 1], [-140, 140]);
  const orbY = useTransform(smoothY, [-1, 1], [-90, 90]);

  useEffect(() => {
    function handlePointerMove(e) {
      pointerX.set((e.clientX / window.innerWidth) * 2 - 1);
      pointerY.set((e.clientY / window.innerHeight) * 2 - 1);
    }

    function handlePointerLeave() {
      pointerX.set(0);
      pointerY.set(0);
    }

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerleave", handlePointerLeave);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerleave", handlePointerLeave);
    };
  }, [pointerX, pointerY]);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#0b0b0c]"
      aria-hidden="true"
    >
      {/* Interactive cursor-reactive emerald spotlight */}
      <motion.div
        style={{ x: orbX, y: orbY }}
        animate={{
          scale: [0.95, 1.08, 0.95],
          opacity: [0.55, 0.88, 0.55],
        }}
        transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-1/2 left-1/2 h-[240px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-radial from-emerald-400/24 via-emerald-600/10 to-transparent blur-2xl"
      />

      {/* Morphing silk emerald waves */}
      <svg
        viewBox="0 0 1440 720"
        fill="none"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
      >
        <defs>
          <motion.linearGradient
            id="emeraldWaveWide"
            gradientUnits="userSpaceOnUse"
            x1="-100"
            y1="360"
            x2="1540"
            y2="340"
            animate={{
              x1: [-200, 350, -200],
              x2: [1100, 1650, 1100],
            }}
            transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
          >
            <stop offset="0%" stopColor="#059669" stopOpacity="0" />
            <stop offset="28%" stopColor="#10b981" stopOpacity="0.65" />
            <stop offset="52%" stopColor="#34d399" stopOpacity="0.95" />
            <stop offset="76%" stopColor="#10b981" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#059669" stopOpacity="0" />
          </motion.linearGradient>

          <linearGradient id="emeraldWaveCore" x1="0%" y1="50%" x2="100%" y2="45%">
            <stop offset="0%" stopColor="#10b981" stopOpacity="0.4" />
            <stop offset="25%" stopColor="#34d399" stopOpacity="0.95" />
            <stop offset="52%" stopColor="#ecfdf5" stopOpacity="1" />
            <stop offset="78%" stopColor="#34d399" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0.4" />
          </linearGradient>

          <filter id="emeraldSoftBlur" x="-15%" y="-30%" width="130%" height="160%">
            <feGaussianBlur stdDeviation="14" />
          </filter>
          <filter id="emeraldCoreBlur" x="-10%" y="-20%" width="120%" height="140%">
            <feGaussianBlur stdDeviation="2.5" />
          </filter>
        </defs>

        <motion.g style={{ x: waveShiftX, y: waveShiftY }}>
          <motion.path
            d={PRIMARY_WAVE_PATHS[0]}
            animate={{ d: PRIMARY_WAVE_PATHS }}
            transition={{ duration: 6.8, repeat: Infinity, ease: "easeInOut" }}
            stroke="url(#emeraldWaveWide)"
            strokeWidth="42"
            strokeLinecap="round"
            filter="url(#emeraldSoftBlur)"
          />

          {/* Glowing halo under the crisp line */}
          <motion.path
            d={PRIMARY_WAVE_PATHS[0]}
            animate={{ d: PRIMARY_WAVE_PATHS }}
            transition={{ duration: 6.8, repeat: Infinity, ease: "easeInOut" }}
            stroke="#34d399"
            strokeOpacity="0.7"
            strokeWidth="5"
            strokeLinecap="round"
            filter="url(#emeraldCoreBlur)"
          />

          {/* Sharp, clearly visible primary emerald filament */}
          <motion.path
            d={PRIMARY_WAVE_PATHS[0]}
            animate={{ d: PRIMARY_WAVE_PATHS }}
            transition={{ duration: 6.8, repeat: Infinity, ease: "easeInOut" }}
            stroke="url(#emeraldWaveCore)"
            strokeWidth="2.4"
            strokeLinecap="round"
          />

          <motion.path
            d={PRIMARY_WAVE_PATHS[0]}
            animate={{
              d: PRIMARY_WAVE_PATHS,
              strokeDashoffset: [1850, 0],
            }}
            transition={{
              d: { duration: 6.8, repeat: Infinity, ease: "easeInOut" },
              strokeDashoffset: { duration: 3.1, repeat: Infinity, ease: "linear" },
            }}
            stroke="#ecfdf5"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeDasharray="210 1640"
          />
        </motion.g>

        <motion.g style={{ x: counterShiftX, y: counterShiftY }}>
          <motion.path
            d={SECONDARY_WAVE_PATHS[0]}
            animate={{ d: SECONDARY_WAVE_PATHS }}
            transition={{ duration: 5.4, repeat: Infinity, ease: "easeInOut" }}
            stroke="#10b981"
            strokeOpacity="0.52"
            strokeWidth="20"
            strokeLinecap="round"
            filter="url(#emeraldSoftBlur)"
          />

          {/* Sharp visible secondary weaving line */}
          <motion.path
            d={SECONDARY_WAVE_PATHS[0]}
            animate={{ d: SECONDARY_WAVE_PATHS }}
            transition={{ duration: 5.4, repeat: Infinity, ease: "easeInOut" }}
            stroke="#34d399"
            strokeOpacity="0.72"
            strokeWidth="1.8"
            strokeLinecap="round"
          />

          <motion.path
            d={SECONDARY_WAVE_PATHS[0]}
            animate={{
              d: SECONDARY_WAVE_PATHS,
              strokeDashoffset: [0, 1750],
            }}
            transition={{
              d: { duration: 5.4, repeat: Infinity, ease: "easeInOut" },
              strokeDashoffset: { duration: 3.8, repeat: Infinity, ease: "linear" },
            }}
            stroke="#a7f3d0"
            strokeOpacity="0.95"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeDasharray="160 1590"
          />
        </motion.g>
      </svg>

      {/* Edge vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_46%,#0b0b0c_96%)]" />
    </div>
  );
}

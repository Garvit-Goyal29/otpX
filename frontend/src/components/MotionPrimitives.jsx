import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

export function FadeUp({ children, delay = 0, className = "" }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.38, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function PageWrapper({ children, className = "" }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function HoverCard({
  children,
  className = "",
  hoverBorderColor = "rgba(161, 161, 170, 0.4)",
}) {
  return (
    <motion.div
      whileHover={{ y: -2, borderColor: hoverBorderColor }}
      transition={{ duration: 0.18, ease: "easeOut" }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function AnimatedBorderCard({
  children,
  className = "",
  startAngle = 0,
}) {
  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ duration: 0.18, ease: "easeOut" }}
      className="relative flex flex-1 overflow-hidden rounded-lg bg-zinc-800/90 p-[1px]"
    >
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <motion.div
          initial={{ rotate: startAngle }}
          animate={{ rotate: startAngle + 360 }}
          transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
          className="aspect-square w-[160%] shrink-0"
          style={{
            background:
              "conic-gradient(from 0deg, transparent 0deg 275deg, rgba(16, 185, 129, 0.35) 315deg, rgba(52, 211, 153, 0.92) 342deg, transparent 360deg)",
          }}
        />
      </div>
      <div
        className={`relative z-10 flex flex-1 flex-col rounded-[7px] bg-[#111113] ${className}`}
      >
        {children}
      </div>
    </motion.div>
  );
}

/** Single continuous beam weaving along outer borders + 1st divider upward + 2nd divider downward. */
export function AnimatedPerimeterCard({
  children,
  className = "",
  speed = 180,
  showDividers = false,
}) {
  const containerRef = useRef(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    function measure() {
      const rect = el.getBoundingClientRect();
      const width = Math.round(rect.width);
      const height = Math.round(rect.height);
      if (!width || !height) return;
      setSize({ width, height });
    }

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const W = size.width;
  const H = size.height;
  const m = 0.75;
  const useWave = showDividers && W >= 700 && H > 10;

  let pathD = "";
  let P = 0;

  if (W > 2 && H > 2) {
    if (useWave) {
      const x1 = W / 3;
      const x2 = (2 * W) / 3;
      pathD = [
        // Forward wave: left ↓ -> box 1 bottom -> -> 1st middle ↑ -> box 2 top -> -> 2nd middle ↓ -> box 3 bottom -> -> right ↑
        `M ${m} ${m}`,
        `L ${m} ${H - m}`,
        `L ${x1} ${H - m}`,
        `L ${x1} ${m}`,
        `L ${x2} ${m}`,
        `L ${x2} ${H - m}`,
        `L ${W - m} ${H - m}`,
        `L ${W - m} ${m}`,
        // Return wave: box 3 top <- -> 2nd middle ↓ -> box 2 bottom <- -> 1st middle ↑ -> box 1 top <-
        `L ${x2} ${m}`,
        `L ${x2} ${H - m}`,
        `L ${x1} ${H - m}`,
        `L ${x1} ${m}`,
        `Z`,
      ].join(" ");
      P = 2 * (W - 2 * m) + 6 * (H - 2 * m);
    } else {
      pathD = `M ${m} ${m} L ${W - m} ${m} L ${W - m} ${H - m} L ${m} ${H - m} Z`;
      P = 2 * (W - 2 * m + H - 2 * m);
    }
  }

  const beamLength = P ? Math.min(180, P * 0.22) : 0;
  const duration = P ? P / speed : 10;

  return (
    <div
      ref={containerRef}
      className="relative flex flex-1 overflow-hidden rounded-lg bg-zinc-800/90 p-[1px]"
    >
      <svg
        className="pointer-events-none absolute inset-0 z-20 h-full w-full"
        viewBox={W && H ? `0 0 ${W} ${H}` : undefined}
        aria-hidden="true"
      >
        {P > 0 && (
          <motion.path
            key={`${W}x${H}-${useWave}-${duration}`}
            d={pathD}
            fill="none"
            stroke="#34d399"
            strokeOpacity="0.92"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={`${beamLength} ${P - beamLength}`}
            style={{ filter: "drop-shadow(0 0 3px rgba(52, 211, 153, 0.85))" }}
            initial={{ strokeDashoffset: 0 }}
            animate={{ strokeDashoffset: -P }}
            transition={{ duration, repeat: Infinity, ease: "linear" }}
          />
        )}
      </svg>
      <div
        className={`relative z-10 flex flex-1 flex-col rounded-[7px] bg-[#111113] ${className}`}
      >
        {children}
      </div>
    </div>
  );
}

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

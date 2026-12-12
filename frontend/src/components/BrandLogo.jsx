export default function BrandLogo({ showVersion = false }) {
  return (
    <span className="inline-flex items-center gap-2 text-zinc-100">
      <svg
        width="19"
        height="19"
        viewBox="0 0 24 24"
        fill="none"
        className="text-stone-200"
        aria-hidden="true"
      >
        <rect
          x="2.5"
          y="2.5"
          width="19"
          height="19"
          rx="4.5"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeOpacity="0.8"
        />
        {/* Exponential rising X mark */}
        <path
          d="M7 16.5C10.5 16 13.5 12 17 6.5"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M8.5 8.5L16.5 16.5"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeOpacity="0.6"
        />
        <circle cx="17.2" cy="6.5" r="1.4" fill="currentColor" />
      </svg>

      <span className="inline-flex items-baseline tracking-tight">
        <span className="font-mono text-xs font-medium text-zinc-300">otp</span>
        <span className="font-heading text-[15px] leading-none font-bold text-stone-100">
          X
        </span>
      </span>

      {showVersion && (
        <span className="rounded border border-zinc-800 bg-zinc-900 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
          v2
        </span>
      )}
    </span>
  );
}

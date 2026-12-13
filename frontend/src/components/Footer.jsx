import { Link } from "react-router-dom";
import {
  ArrowUpIcon,
  ArrowUpRightIcon,
  EnvelopeIcon,
} from "@heroicons/react/24/outline";
import BrandLogo from "./BrandLogo";

const FOOTER_COLUMNS = [
  {
    title: "Product",
    links: [
      { label: "Home", to: "/" },
      { label: "Get API Key", to: "/register" },
      { label: "Playground", to: "/playground" },
      { label: "Log In", to: "/login" },
      { label: "Sign Up", to: "/signup" },
    ],
  },
  {
    title: "Developers",
    links: [
      { label: "SDK", to: "/sdk" },
      { label: "API Docs", to: "/docs" },
      { label: "SMTP Registration", to: "/register" },
      { label: "Send & Verify Flow", to: "/playground" },
    ],
  },
  {
    title: "About Me",
    links: [
      { label: "About otpX", to: "/about" },
      { label: "Versions & Roadmap", to: "/versions" },
    ],
  },
  {
    title: "Terms & Policies",
    links: [
      { label: "Terms & Conditions", to: "/terms" },
      { label: "Privacy Notice", to: "/privacy" },
    ],
  },
];

const SOCIAL_LINKS = [
  {
    name: "GitHub",
    href: "https://github.com/Garvit-Goyal29",
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
      </svg>
    ),
  },
  {
    name: "X",
    href: "https://x.com",
    icon: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/in/garvit-goyal-00073733a/",
    icon: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
      </svg>
    ),
  },
];

export default function Footer() {
  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <footer className="relative z-10 border-t border-zinc-800/80 bg-[#080809]">
      <div className="mx-auto flex max-w-5xl flex-col gap-10 px-4 py-3">
        {/* Top section: Brand + Link columns */}
        <div className="flex flex-col gap-8 md:flex-row md:justify-between">
          <div className="flex max-w-xs flex-col gap-3">
            <Link to="/" className="flex w-fit items-center">
              <BrandLogo showVersion />
            </Link>

            <p className="text-[11.5px] leading-relaxed text-zinc-400">
              Minimal BYO-SMTP OTP API built for developers. Connect your own
              mail credentials once and verify users over two simple REST calls.
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <Link
                to="/register"
                className="inline-flex items-center gap-1 rounded bg-stone-200 px-2.5 py-1 text-[11px] font-medium text-zinc-950 transition-opacity hover:opacity-90"
              >
                <span>Get API Key</span>
                <ArrowUpRightIcon className="h-3 w-3" />
              </Link>
              <Link
                to="/about/#creator"
                className="inline-flex items-center gap-1 rounded border border-zinc-800 px-2.5 py-1 text-[11px] text-zinc-300 transition-colors hover:border-zinc-700 hover:text-zinc-100"
              >
                <span>About Creator</span>
              </Link>
            </div>
          </div>

          <div className="flex flex-wrap gap-8 sm:gap-10 md:justify-end">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title} className="flex min-w-[110px] flex-col gap-2.5">
                <span className="font-mono text-[10.5px] text-zinc-400">
                  {col.title}
                </span>
                <ul className="flex flex-col gap-2">
                  {col.links.map((item) => (
                    <li key={item.label}>
                      <Link
                        to={item.to}
                        className="text-xs text-zinc-300 transition-colors hover:text-emerald-400"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom bar: Social icons + copyright + status/back-to-top */}
        <div className="flex flex-col items-start justify-between gap-4 border-t border-zinc-800/80 pt-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3.5 text-zinc-400">
            {SOCIAL_LINKS.map((s) => (
              <a
                key={s.name}
                href={s.href}
                target="_blank"
                rel="noreferrer"
                aria-label={s.name}
                className="transition-colors hover:text-emerald-400"
              >
                {s.icon}
              </a>
            ))}
            <a
              href="mailto:garvitgoyal29557@gmail.com"
              aria-label="Email Garvit Goyal"
              className="transition-colors hover:text-emerald-400"
            >
              <EnvelopeIcon className="h-4 w-4" />
            </a>
          </div>

          <p className="text-[11px] text-zinc-400">
            otpX &copy; 2026 &middot; Built by{" "}
            <Link to="/about#creator" className="text-zinc-300 hover:text-emerald-400">
              Garvit Goyal
            </Link>
          </p>

          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-zinc-800 bg-[#111113] px-3 py-1 text-[11px] text-zinc-300 transition-colors hover:border-zinc-700 hover:text-emerald-400"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <span>Back to top</span>
            <ArrowUpIcon className="h-3 w-3" />
          </button>
        </div>
      </div>
    </footer>
  );
}

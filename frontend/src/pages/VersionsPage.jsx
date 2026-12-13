import { Link } from "react-router-dom";
import { ArrowRightIcon } from "@heroicons/react/24/outline";
import { FadeUp, PageWrapper } from "../components/MotionPrimitives";

const VERSIONS = [
  {
    version: "V1",
    title: "Core OTP Infrastructure",
    subtitle: "Initial public release — guest BYOS setup",
    badgeText: null,
    isActiveFocus: false,
    items: [
      "OTP generation and verification",
      "Email delivery via Bring Your Own SMTP",
      "5-minute OTP expiration (MongoDB TTL)",
      "Direct 1-key-per-email guest registration",
      "Stateless REST APIs (/send & /verify)",
    ],
  },
  {
    version: "V2",
    title: "Security & Developer Management",
    subtitle: "JWT accounts, multi-key console & security hardening",
    badgeText: null,
    isActiveFocus: false,
    items: [
      "Login and signup (JWT authentication)",
      "Developer dashboard & guest SMTP reclaim",
      "Multiple SMTP senders & multiple API keys per sender",
      "AES-256-GCM SMTP encryption & SHA-256 hashed keys/OTPs",
      "API key rotation and revocation",
      "IP rate limiting across auth, registration, send & verify",
      "Live API usage tracking (sent & verified counts)",
      "Developer-specific data isolation",
    ],
  },
  {
    version: "V3",
    title: "Official SDK & Self-Verified Auth",
    subtitle: "Published otpx-sdk on npm & dogfooded email verification",
    badgeText: "Live now",
    isActiveFocus: true,
    items: [
      "Official otpx-sdk for Node.js (>= 22) published on npm",
      "otpX developer signup email verification built directly on otpx-sdk",
      "SDK quickstart, TypeScript types & examples in Docs and Dashboard",
    ],
  },
  {
    version: "V4",
    title: "Templates, Webhooks & Multi-Runtime",
    subtitle: "Planned next release",
    badgeText: "Next focus",
    isActiveFocus: false,
    items: [
      "Custom HTML email templates & sender branding",
      "Webhook & delivery status events",
      "OAuth social sign-in & additional language SDKs",
    ],
  },
];

export default function VersionsPage() {
  return (
    <PageWrapper className="flex flex-col gap-8 py-10">
      <div className="flex flex-col gap-1.5">
        <span className="font-mono text-[10.5px] uppercase tracking-widest text-zinc-500">
          Releases & Roadmap
        </span>
        <h1 className="font-heading text-3xl text-stone-100">
          otpX Version Roadmap
        </h1>
        <p className="max-w-xl text-[13px] leading-relaxed text-zinc-400">
          Track what shipped in V1 and V2, and what is planned next for the V3
          SDK release.
        </p>
      </div>

      <FadeUp>
        <section className="flex flex-col divide-y divide-zinc-800/80 rounded-lg border border-zinc-800 bg-[#111113] p-6">
          {VERSIONS.map((release, idx) => (
            <div
              key={release.version}
              className={`flex items-start gap-4 ${
                idx === 0 ? "pb-6" : idx === VERSIONS.length - 1 ? "pt-6" : "py-6"
              }`}
            >
              <div
                className={`font-heading flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-sm font-semibold ${
                  release.isActiveFocus
                    ? "border border-emerald-400/50 bg-emerald-400/15 text-emerald-300"
                    : "border border-zinc-800 bg-[#0b0b0c] text-stone-200"
                }`}
              >
                {release.version}
              </div>

              <div className="flex flex-1 flex-col gap-3">
                <div className="flex flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="font-heading text-sm font-medium text-stone-100">
                      {release.title}
                    </h2>
                    {release.badgeText && (
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10.5px] ${
                          release.isActiveFocus
                            ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-400"
                            : "border-zinc-700 bg-zinc-900 text-zinc-300"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            release.isActiveFocus ? "bg-emerald-400" : "bg-zinc-400"
                          }`}
                        />
                        <span>{release.badgeText}</span>
                      </span>
                    )}
                  </div>

                  {release.subtitle && (
                    <p className="text-[12px] text-zinc-400">
                      {release.subtitle}
                    </p>
                  )}
                </div>

                <ul className="flex flex-col gap-2 text-[13px] text-zinc-300">
                  {release.items.map((item) => (
                    <li key={item} className="flex items-center gap-2.5">
                      <span
                        className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                          release.isActiveFocus
                            ? "bg-emerald-400/80"
                            : "bg-zinc-500"
                        }`}
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </section>
      </FadeUp>

      <div className="flex flex-wrap items-center gap-2.5">
        <Link
          to="/signup"
          className="inline-flex items-center gap-1.5 rounded bg-gradient-to-b from-stone-100 to-stone-300 px-3 py-1.5 text-xs font-medium text-zinc-950 transition-opacity hover:opacity-90"
        >
          <span>Open Developer Dashboard</span>
          <ArrowRightIcon className="h-3.5 w-3.5" />
        </Link>
        <Link
          to="/docs"
          className="rounded border border-zinc-800 bg-[#111113] px-3 py-1.5 text-xs text-zinc-300 transition-colors hover:border-zinc-700 hover:text-zinc-100"
        >
          Read API Docs
        </Link>
        <Link
          to="/about"
          className="rounded border border-zinc-800 bg-transparent px-3 py-1.5 text-xs text-zinc-400 transition-colors hover:border-zinc-700 hover:text-emerald-400"
        >
          About otpX
        </Link>
      </div>
    </PageWrapper>
  );
}

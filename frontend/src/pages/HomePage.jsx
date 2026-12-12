import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useScroll } from "framer-motion";
import { API_BASE_URL } from "../config/api";
import {
  ArrowRightIcon,
  BoltIcon,
  CheckBadgeIcon,
  ClockIcon,
  CpuChipIcon,
  EnvelopeIcon,
  KeyIcon,
  LockClosedIcon,
  PlusIcon,
  ShieldCheckIcon,
} from "@heroicons/react/24/outline";
import ScrollProcessCard from "../components/ScrollProcessCard";
import { SMTP_PROVIDERS } from "../components/ProviderLogos";
import {
  AnimatedBorderCard,
  FadeUp,
  HoverCard,
  PageWrapper,
} from "../components/MotionPrimitives";

const LivePipeline = lazy(() => import("../components/LivePipeline"));

const STEPS = [
  {
    step: "01",
    icon: KeyIcon,
    title: "Register SMTP & Get API Key",
    desc: "Pick Gmail, Outlook, Brevo, Yahoo, or Zoho and submit your smtpEmail + App Password. otpX runs transporter.verify() live before issuing your optx_... key.",
    link: "/register",
    cta: "Open Registration",
  },
  {
    step: "02",
    icon: EnvelopeIcon,
    title: "Send 6-Digit OTP",
    desc: "Your backend calls POST /api/send with { apiKey, userEmail }. otpX dispatches the code over your SMTP and returns { requestId, expiresIn: 300 }.",
    link: "/docs",
    cta: "Read Send Docs",
  },
  {
    step: "03",
    icon: ShieldCheckIcon,
    title: "Verify & Issue Your Auth",
    desc: "Forward { requestId, otp, apiKey } to POST /api/verify. Once matched, otpX deletes the OTP immediately and returns { success: true, userEmail }.",
    link: "/playground",
    cta: "Try Playground",
  },
];

const CAPABILITIES = [
  {
    icon: BoltIcon,
    title: "Live SMTP Pre-Check",
    desc: "Invalid App Passwords or blocked hosts fail immediately on registration—nothing broken is saved.",
  },
  {
    icon: ClockIcon,
    title: "5-Minute Auto Expiry",
    desc: "Every OTP expires in 300s via MongoDB TTL and is checked strictly by timestamp on verify.",
  },
  {
    icon: ShieldCheckIcon,
    title: "5-Attempt Brute-Force Cap",
    desc: "After 5 wrong guesses on a requestId, otpX blocks verification with HTTP 429.",
  },
  {
    icon: CpuChipIcon,
    title: "Immediate Cleanup",
    desc: "Verified OTP records are deleted right away so codes can never be replayed.",
  },
  {
    icon: CheckBadgeIcon,
    title: "JWT & Session Agnostic",
    desc: "otpX never touches cookies or user tables. Use verified userEmail to sign your own JWT.",
  },
  {
    icon: LockClosedIcon,
    title: "Zero Vendor Lock-In",
    desc: "Send through your own Gmail, Outlook, or Brevo SMTP—no per-OTP platform fees.",
  },
];

const FAQS = [
  {
    q: "How do I store requestId between /send and /verify?",
    a: "Return requestId to your frontend and keep it in sessionStorage (or React state) for the current tab, then delete it right after /api/verify returns success.",
  },
  {
    q: "Does otpX conflict with my JWT or session login?",
    a: "No. Your backend calls otpX over REST. When /api/verify returns { success: true, userEmail }, your backend signs its own JWT or creates the user normally.",
  },
  {
    q: "Why do I need an App Password instead of my email password?",
    a: "Gmail, Outlook, Yahoo, and Zoho block normal account passwords on third-party SMTP logins. Enable 2-Step Verification and generate a 16-character App Password.",
  },
  {
    q: "Can I generate multiple API keys for different apps?",
    a: "Yes. Guest registration issues one key per email, while signing up for the Dashboard lets you connect multiple SMTP senders, create, rotate, or delete multiple API keys, and track live OTP usage.",
  },
];

const EFFICIENCY_METRICS = [
  {
    value: "~80%",
    label: "Less OTP Boilerplate",
    note: "2 REST calls (/send & /verify) instead of 5+ custom auth mailer, TTL & cleanup modules.",
  },
  {
    value: "~75%",
    label: "Faster Integration",
    note: "Skip Nodemailer transport debugging, expiry timers, and retry-limit edge cases per app.",
  },
  {
    value: "300s",
    label: "Auto TTL & 5-Try Cap",
    note: "Built-in 5-minute MongoDB purge, 5-attempt lockout, and IP rate limiting.",
  },
  {
    value: "AES-256",
    label: "+ SHA-256 Security",
    note: "SMTP App Passwords encrypted at rest; API keys and OTPs stored as one-way hashes.",
  },
];

export default function HomePage() {
  const [openFaq, setOpenFaq] = useState(0);
  const [liveStats, setLiveStats] = useState(null);
  const heroScrollRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroScrollRef,
    offset: ["start start", "end end"],
  });

  useEffect(() => {
    let active = true;

    function loadStats() {
      fetch(`${API_BASE_URL}/api/stats`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (active && data?.success) setLiveStats(data);
        })
        .catch(() => { });
    }

    loadStats();
    const timer = window.setInterval(loadStats, 30000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  const liveMetricCards = [
    { label: "SMTP Senders", value: liveStats ? liveStats.totalSenders : "—" },
    { label: "Active API Keys", value: liveStats ? liveStats.totalKeys : "—" },
    { label: "OTPs Sent", value: liveStats ? liveStats.totalSent : "—" },
    { label: "OTPs Verified", value: liveStats ? liveStats.totalVerified : "—" },
  ];

  return (
    <PageWrapper className="flex flex-col">
      {/* Pinned sticky Hero: page pauses smoothly while scroll drives the 5-step orbital flow */}
      <div ref={heroScrollRef} className="relative md:h-[165vh]">
        <section className="flex flex-col gap-10 py-10 md:sticky md:top-14 md:min-h-[calc(100vh-3.5rem)] md:flex-row md:items-center md:justify-between md:gap-12 md:py-10">
          <div className="flex w-full flex-col gap-7 md:w-7/12">
            {/* Primary Editorial Group: Eyebrow -> Headline -> Lead Copy */}
            <div className="flex flex-col gap-3.5">
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-widest text-zinc-400"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400/90" />
                <span>OTP Infrastructure</span>
                <span className="text-zinc-600">&mdash;</span>
                <span className="text-zinc-300">Powered by Your SMTP</span>
              </motion.div>

              <h1
                className="font-heading max-w-xl bg-gradient-to-b from-stone-100 to-zinc-400 bg-clip-text text-3xl leading-[1.1] font-semibold tracking-tight text-transparent sm:text-4xl lg:text-[2rem]"
              >
                Email OTPs through your own SMTP.
              </h1>

              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.1 }}
                className="max-w-[32rem] text-[13.5px] leading-relaxed text-zinc-400"
              >
                otpX is a focused OTP microservice for developers. Connect your own
                Gmail, Outlook, Brevo, Yahoo, or Zoho SMTP once, get an API key, and
                handle 6-digit email verification in two simple REST calls.
              </motion.p>
            </div>

            {/* Action Tier: Primary, Secondary, Tertiary */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.15 }}
              className="flex flex-wrap items-center gap-3"
            >
              <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.98 }}>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 rounded bg-gradient-to-b from-stone-100 to-stone-300 px-4 py-2 text-xs font-medium text-zinc-950 transition-opacity hover:opacity-90"
                >
                  <span>Get API Key</span>
                  <ArrowRightIcon className="h-3.5 w-3.5" />
                </Link>
              </motion.div>

              <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.98 }}>
                <Link
                  to="/docs"
                  className="inline-flex items-center rounded border border-zinc-800 bg-[#111113] px-4 py-2 text-xs text-zinc-300 transition-colors hover:border-zinc-700 hover:text-zinc-100"
                >
                  Read API Docs
                </Link>
              </motion.div>

              <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.98 }}>
                <Link
                  to="/playground"
                  className="inline-flex items-center rounded border border-zinc-800 bg-transparent px-4 py-2 text-xs text-zinc-400 transition-colors hover:border-zinc-700 hover:text-zinc-200"
                >
                  Live Playground
                </Link>
              </motion.div>
            </motion.div>

            {/* Supporting Tier: SMTP Providers */}
            <div className="mt-1 flex flex-col gap-3 border-t border-zinc-800/70 pt-6">
              <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-500">
                Supported SMTP Providers
              </span>
              <div className="flex flex-wrap items-center gap-2.5">
                {SMTP_PROVIDERS.map((provider) => (
                  <motion.div
                    key={provider.id}
                    whileHover={{
                      borderColor: "rgba(161, 161, 170, 0.5)",
                      y: -2,
                    }}
                    transition={{ duration: 0.16 }}
                    className="flex items-center gap-2 rounded-md border border-zinc-800/90 bg-[#111113] px-3 py-2 text-xs text-zinc-200"
                  >
                    {provider.logo}
                    <span className="font-medium">{provider.name}</span>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>

          <div className="w-full md:w-5/12">
            <ScrollProcessCard progressValue={scrollYProgress} />
          </div>
        </section>
      </div>

      {/* Lazy-loaded Pipeline Breakdown */}
      <section className="flex flex-col border-t border-zinc-800/80 py-12">
        <FadeUp delay={0.05}>
          <Suspense
            fallback={
              <div className="h-[310px] rounded-lg border border-zinc-800 bg-[#111113]" />
            }
          >
            <LivePipeline />
          </Suspense>
        </FadeUp>
      </section>

      {/* Numeric Metrics: Live Platform Counters + Boilerplate Savings */}
      <section className="flex flex-col gap-6 border-t border-zinc-800/80 py-12">
        <FadeUp className="flex flex-wrap items-end justify-between gap-2">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-zinc-400">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              <span>Platform &amp; Efficiency</span>
            </div>
            <h2 className="font-heading text-xl font-medium text-zinc-100">
              Live Usage &amp; Developer Time Saved
            </h2>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-emerald-400">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-80" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
            </span>
            <span>Live</span>
          </span>
        </FadeUp>

        {/* Row 1: Live MongoDB platform stats */}
        <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap">
          {liveMetricCards.map((item) => (
            <div
              key={item.label}
              className="flex flex-1 min-w-[150px] items-center justify-between rounded-lg border border-zinc-800 bg-[#111113] p-5"
            >
              <div className="flex flex-col gap-1">
                <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                  {item.label}
                </span>
                <span className="font-heading text-2xl font-semibold tabular-nums text-stone-100">
                  {item.value}
                </span>
              </div>
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
            </div>
          ))}
        </div>

        {/* Row 2: Code & setup reduction metrics */}
        <div className="flex flex-col gap-4 md:flex-row md:flex-wrap">
          {EFFICIENCY_METRICS.map((metric, idx) => (
            <FadeUp
              key={metric.label}
              delay={idx * 0.05}
              className="flex w-full md:w-[calc(25%-12px)]"
            >
              <AnimatedBorderCard
                startAngle={idx * 90}
                className="min-h-[148px] justify-between gap-2 p-5"
              >
                <span className="font-heading text-2xl font-semibold text-emerald-400">
                  {metric.value}
                </span>
                <div className="flex flex-col gap-1">
                  <h3 className="font-heading text-xs font-medium text-zinc-100">
                    {metric.label}
                  </h3>
                  <p className="text-[11.5px] leading-relaxed text-zinc-400">
                    {metric.note}
                  </p>
                </div>
              </AnimatedBorderCard>
            </FadeUp>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="flex flex-col gap-6 border-t border-zinc-800/80 py-12">
        <FadeUp className="flex flex-col gap-1.5">
          <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">
            How It Works
          </span>
          <h2 className="font-heading text-xl font-medium text-zinc-100">
            From SMTP Registration to Verified User
          </h2>
        </FadeUp>

        <div className="flex flex-col gap-4 md:flex-row">
          {STEPS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <FadeUp key={item.step} delay={idx * 0.08} className="flex flex-1">
                <AnimatedBorderCard
                  startAngle={idx * 120}
                  className="min-h-[210px] justify-between p-5"
                >
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] text-zinc-400">
                        {item.step}
                      </span>
                      <Icon className="h-4 w-4 text-zinc-400" />
                    </div>
                    <h3 className="font-heading text-sm font-medium text-zinc-100">
                      {item.title}
                    </h3>
                    <p className="text-[12px] leading-relaxed text-zinc-400">
                      {item.desc}
                    </p>
                  </div>

                  <Link
                    to={item.link}
                    className="group mt-5 inline-flex items-center gap-1 text-[11.5px] text-zinc-300 transition-colors hover:text-stone-100"
                  >
                    <span>{item.cta}</span>
                    <ArrowRightIcon className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </AnimatedBorderCard>
              </FadeUp>
            );
          })}
        </div>
      </section>

      {/* Capabilities */}
      <section className="flex flex-col gap-6 border-t border-zinc-800/80 py-12">
        <FadeUp className="flex flex-col gap-1.5">
          <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">
            Architecture
          </span>
          <h2 className="font-heading text-xl font-medium text-zinc-100">
            Built Minimal, Predictable, and Easy to Wire
          </h2>
        </FadeUp>

        <div className="flex flex-col gap-4 md:flex-row md:flex-wrap">
          {CAPABILITIES.map((cap, idx) => {
            const Icon = cap.icon;
            return (
              <FadeUp
                key={cap.title}
                delay={idx * 0.05}
                className="flex w-full md:w-[calc(33.333%-11px)]"
              >
                <HoverCard
                  hoverBorderColor="rgba(52, 211, 153, 0.65)"
                  className="flex min-h-[126px] flex-1 flex-col justify-between gap-2 rounded-lg border border-zinc-800 bg-[#111113] p-5"
                >
                  <div className="flex items-center gap-2">
                    <Icon className="h-4 w-4 text-zinc-400" />
                    <h3 className="font-heading text-xs font-medium text-zinc-100">
                      {cap.title}
                    </h3>
                  </div>
                  <p className="text-[11.5px] leading-relaxed text-zinc-400">
                    {cap.desc}
                  </p>
                </HoverCard>
              </FadeUp>
            );
          })}
        </div>
      </section>

      {/* FAQ */}
      <section className="flex flex-col gap-6 border-t border-zinc-800/80 py-12">
        <FadeUp className="flex flex-col gap-1.5">
          <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">
            Developer FAQ
          </span>
          <h2 className="font-heading text-xl font-medium text-zinc-100">
            Common Questions
          </h2>
        </FadeUp>

        <div className="flex min-h-[185px] flex-col divide-y divide-zinc-800/70">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <FadeUp key={faq.q} delay={idx * 0.05}>
                <div className="flex flex-col py-3.5 first:pt-1 last:pb-2">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 text-left"
                    aria-expanded={isOpen}
                  >
                    <div className="flex items-baseline gap-3">
                      <span className="font-mono text-xs font-medium text-zinc-400">
                        0{idx + 1}
                      </span>
                      <h3
                        className={`font-heading text-sm font-medium transition-colors ${isOpen
                          ? "text-stone-100"
                          : "text-zinc-300 hover:text-stone-100"
                          }`}
                      >
                        {faq.q}
                      </h3>
                    </div>

                    <motion.span
                      animate={{ rotate: isOpen ? 45 : 0 }}
                      transition={{ duration: 0.2, ease: "easeOut" }}
                      className="shrink-0 text-zinc-400"
                    >
                      <PlusIcon className="h-4 w-4" />
                    </motion.span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <p className="pt-2.5 pl-7 text-[12.5px] leading-relaxed text-zinc-400">
                          {faq.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </FadeUp>
            );
          })}
        </div>
      </section>
    </PageWrapper>
  );
}

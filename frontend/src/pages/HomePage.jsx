import { Suspense, lazy, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useScroll } from "framer-motion";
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
    desc: "Pick Gmail, Outlook, Brevo, Yahoo, or Zoho and submit your devEmail + App Password. otpX runs transporter.verify() live before issuing your optx_... key.",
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
    a: "In v1, one API key is issued per email. Developer login, multi-key management, encryption-at-rest, and key deletion are planned for v2.",
  },
];

export default function HomePage() {
  const [openFaq, setOpenFaq] = useState(0);
  const heroScrollRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroScrollRef,
    offset: ["start start", "end end"],
  });

  return (
    <PageWrapper className="flex flex-col gap-10 pb-5">
      {/* Pinned sticky Hero: page pauses smoothly while scroll drives the 5-step orbital flow */}
      <div ref={heroScrollRef} className="relative md:h-[185vh]">
        <section className="flex flex-col gap-8 py-10 md:sticky md:top-12 md:min-h-[calc(100vh-3rem)] md:flex-row md:items-center md:justify-between md:py-8">
          <div className="flex w-full flex-col gap-5 md:w-7/12">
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
              className="font-heading max-w-xl bg-gradient-to-b from-stone-100 to-zinc-400 bg-clip-text text-3xl leading-[1.12] font-semibold tracking-tight text-transparent sm:text-4xl"
            >
              Email OTPs through your own SMTP.
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.1 }}
              className="max-w-xl text-[13px] leading-relaxed text-zinc-400"
            >
              otpX is a focused OTP microservice for developers. Connect your own
              Gmail, Outlook, Brevo, Yahoo, or Zoho SMTP once, get an API key, and
              handle 6-digit email verification in two simple REST calls.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.15 }}
              className="flex flex-wrap items-center gap-2.5"
            >
              <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.98 }}>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 rounded bg-gradient-to-b from-stone-100 to-stone-300 px-3 py-1.5 text-xs font-medium text-zinc-950 transition-opacity hover:opacity-90"
                >
                  <span>Get API Key</span>
                  <ArrowRightIcon className="h-3.5 w-3.5" />
                </Link>
              </motion.div>

              <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.98 }}>
                <Link
                  to="/docs"
                  className="inline-flex items-center rounded border border-zinc-800 bg-[#111113] px-3 py-1.5 text-xs text-zinc-300 transition-colors hover:border-zinc-700 hover:text-zinc-100"
                >
                  Read API Docs
                </Link>
              </motion.div>

              <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.98 }}>
                <Link
                  to="/playground"
                  className="inline-flex items-center rounded border border-zinc-800 bg-transparent px-3 py-1.5 text-xs text-zinc-400 transition-colors hover:border-zinc-700 hover:text-zinc-200"
                >
                  Live Playground
                </Link>
              </motion.div>
            </motion.div>

            <div className="flex flex-col gap-2.5 pt-2">
              <span className="font-mono text-[10.5px] uppercase tracking-wider text-zinc-400">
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
      <FadeUp delay={0.05}>
        <Suspense
          fallback={
            <div className="h-[310px] rounded-lg border border-zinc-800 bg-[#111113]" />
          }
        >
          <LivePipeline />
        </Suspense>
      </FadeUp>

      {/* How it works */}
      <section className="flex flex-col gap-5 border-t border-zinc-800/80 pt-5">
        <FadeUp className="flex flex-col gap-1">
          <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">
            How It Works
          </span>
          <h2 className="font-heading text-lg font-medium text-zinc-100">
            From SMTP Registration to Verified User
          </h2>
        </FadeUp>

        <div className="flex flex-col gap-3 md:flex-row">
          {STEPS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <FadeUp key={item.step} delay={idx * 0.08} className="flex flex-1">
                <AnimatedBorderCard
                  startAngle={idx * 120}
                  className="justify-between p-4"
                >
                  <div className="flex flex-col gap-2.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] text-zinc-400">
                        {item.step}
                      </span>
                      <Icon className="h-4 w-4 text-zinc-400" />
                    </div>
                    <h3 className="font-heading text-xs font-medium text-zinc-100">
                      {item.title}
                    </h3>
                    <p className="text-[11.5px] leading-relaxed text-zinc-400">
                      {item.desc}
                    </p>
                  </div>

                  <Link
                    to={item.link}
                    className="group mt-4 inline-flex items-center gap-1 text-[11px] text-zinc-300 transition-colors hover:text-stone-100"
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
      <section className="flex flex-col gap-5 border-t border-zinc-800/80 pt-5">
        <FadeUp className="flex flex-col gap-1">
          <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">
            Architecture
          </span>
          <h2 className="font-heading text-lg font-medium text-zinc-100">
            Built Minimal, Predictable, and Easy to Wire
          </h2>
        </FadeUp>

        <div className="flex flex-col gap-3 md:flex-row md:flex-wrap">
          {CAPABILITIES.map((cap, idx) => {
            const Icon = cap.icon;
            return (
              <FadeUp
                key={cap.title}
                delay={idx * 0.05}
                className="flex w-full md:w-[calc(33.333%-8px)]"
              >
                <HoverCard
                  hoverBorderColor="rgba(52, 211, 153, 0.65)"
                  className="flex flex-1 flex-col gap-1.5 rounded-lg border border-zinc-800 bg-[#111113] p-3.5"
                >
                  <div className="flex items-center gap-2">
                    <Icon className="h-3.5 w-3.5 text-zinc-400" />
                    <h3 className="font-heading text-xs font-medium text-zinc-200">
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
      <section className="flex flex-col gap-5 border-t border-zinc-800/80 pt-5">
        <FadeUp className="flex flex-col gap-1">
          <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">
            Developer FAQ
          </span>
          <h2 className="font-heading text-lg font-medium text-zinc-100">
            Common Questions
          </h2>
        </FadeUp>

        <div className="flex min-h-[160px] flex-col divide-y divide-zinc-800/70">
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

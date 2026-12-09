import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  EnvelopeIcon,
  KeyIcon,
  ShieldCheckIcon,
} from "@heroicons/react/24/outline";
import CodeBlock from "./CodeBlock";

const AUTO_CYCLE_MS = 7000;

const PIPELINE_DETAILS = [
  {
    id: "01",
    tab: "Registration",
    method: "POST",
    path: "/api/registration",
    icon: KeyIcon,
    note: "Verifies SMTP login live via Nodemailer before saving developer and issuing apiKey.",
    request: `{\n  "smtpProvider": "gmail",\n  "devEmail": "app@gmail.com",\n  "appPass": "xxxx xxxx xxxx xxxx"\n}`,
    response: `{\n  "success": true,\n  "message": "SMTP registered successfully",\n  "developerId": "674f...",\n  "apiKey": "optx_9f2a...48c1"\n}`,
    facts: ["One key per email (v1)", "Supports 587 / 465", "409 if email exists"],
  },
  {
    id: "02",
    tab: "Send OTP",
    method: "POST",
    path: "/api/send",
    icon: EnvelopeIcon,
    note: "Generates a 6-digit numeric OTP, sends it via your SMTP, and stores a 5-minute record.",
    request: `{\n  "apiKey": "optx_9f2a...48c1",\n  "userEmail": "user@example.com"\n}`,
    response: `{\n  "success": true,\n  "message": "OTP email accepted by SMTP server",\n  "requestId": "7d1a-...",\n  "expiresIn": 300\n}`,
    facts: ["300s MongoDB TTL", "Unique requestId per send", "Keep reqId in sessionStorage"],
  },
  {
    id: "03",
    tab: "Verify OTP",
    method: "POST",
    path: "/api/verify",
    icon: ShieldCheckIcon,
    note: "Checks expiry and attempt limit, deletes the OTP immediately on match, and returns userEmail.",
    request: `{\n  "apiKey": "optx_9f2a...48c1",\n  "requestId": "7d1a-...",\n  "otp": "482910"\n}`,
    response: `{\n  "success": true,\n  "message": "OTP verified successfully",\n  "userEmail": "user@example.com"\n}`,
    facts: ["Max 5 attempts (429)", "Deleted immediately on verify", "Sign your own JWT after"],
  },
];

export default function LivePipeline() {
  const [selected, setSelected] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSelected((prev) => (prev + 1) % PIPELINE_DETAILS.length);
    }, AUTO_CYCLE_MS);
    return () => clearTimeout(timer);
  }, [selected]);

  const current = PIPELINE_DETAILS[selected];
  const Icon = current.icon;

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-zinc-800 bg-[#111113] p-4">
      {/* Header + clickable tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800/80 pb-3">
        <div className="flex flex-col gap-0.5">
          <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-500">
            Pipeline Breakdown
          </span>
          <h2 className="font-heading text-sm font-medium text-zinc-100">
            Inspect Each Step in Detail
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded border border-zinc-800 bg-[#0b0b0c] p-0.5">
          {PIPELINE_DETAILS.map((item, idx) => {
            const active = selected === idx;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelected(idx)}
                className={`relative cursor-pointer rounded px-2.5 py-1 text-[11px] transition-colors ${
                  active
                    ? "font-medium text-zinc-950"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="pipeline-detail-tab"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded bg-stone-200"
                  />
                )}
                <span className="relative z-10 font-mono">
                  {item.id} {item.tab}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Subtle 7s cycle progress bar */}
      <div className="h-[1px] w-full overflow-hidden bg-zinc-800/70">
        <motion.div
          key={`bar-${current.id}`}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: AUTO_CYCLE_MS / 1000, ease: "linear" }}
          style={{ transformOrigin: "left" }}
          className="h-full w-full bg-emerald-400/80"
        />
      </div>

      {/* Fixed-height body so all 3 steps stay identical in box size without inner scrollbars */}
      <div className="flex flex-col justify-between md:h-[236px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="flex h-full flex-col justify-between gap-3"
          >
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2">
                <Icon className="h-4 w-4 shrink-0 text-stone-200" />
                <span className="rounded border border-zinc-700 bg-zinc-900 px-1.5 py-0.5 font-mono text-[10px] text-stone-200">
                  {current.method}
                </span>
                <code className="font-mono text-xs text-zinc-100">
                  {current.path}
                </code>
              </div>
              <p className="text-[11.5px] text-zinc-400">{current.note}</p>
            </div>

            <div className="flex flex-col gap-3 md:flex-row">
              <div className="flex flex-1 flex-col rounded border border-zinc-800/80 bg-[#0b0b0c] p-3 md:h-[144px]">
                <div className="mb-1 font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                  Request JSON
                </div>
                <CodeBlock code={current.request} className="text-[10.5px] leading-[1.45]" />
              </div>

              <div className="flex flex-1 flex-col rounded border border-zinc-800/80 bg-[#0b0b0c] p-3 md:h-[144px]">
                <div className="mb-1 font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                  Response JSON
                </div>
                <CodeBlock code={current.response} className="text-[10.5px] leading-[1.45]" />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t border-zinc-800/70 pt-2.5 text-[11px] text-zinc-400">
              {current.facts.map((fact) => (
                <span
                  key={fact}
                  className="rounded border border-zinc-800 bg-[#0b0b0c] px-2 py-0.5 font-mono text-[10.5px] text-zinc-300"
                >
                  {fact}
                </span>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

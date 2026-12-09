import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowPathIcon,
  CheckCircleIcon,
  CheckIcon,
  ClipboardDocumentIcon,
  CommandLineIcon,
  ExclamationCircleIcon,
  PaperAirplaneIcon,
  ShieldCheckIcon,
} from "@heroicons/react/24/outline";
import { API_BASE_URL } from "../config/api";
import { FadeUp, PageWrapper } from "./MotionPrimitives";
import CodeBlock from "./CodeBlock";

const DEMO_API_KEY = "optx_demo_sandbox_9f2a8c1e";
const DEMO_EMAIL = "demo@otpx.dev";

export default function LiveTester({ initialApiKey, standalone = false }) {
  const [apiKey, setApiKey] = useState(initialApiKey || "");
  const [userEmail, setUserEmail] = useState("");
  const [requestId, setRequestId] = useState("");
  const [otp, setOtp] = useState("");

  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [sendStatus, setSendStatus] = useState(null);
  const [verifyStatus, setVerifyStatus] = useState(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [lastTrace, setLastTrace] = useState(null);
  const [inspectorTab, setInspectorTab] = useState("response");
  const [copiedId, setCopiedId] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);
  const [demoSession, setDemoSession] = useState(null);

  useEffect(() => {
    if (initialApiKey) {
      setApiKey(initialApiKey);
    }
  }, [initialApiKey]);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const t = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, [secondsLeft]);

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function handleReset() {
    setRequestId("");
    setOtp("");
    setSendStatus(null);
    setVerifyStatus(null);
    setSecondsLeft(0);
    setLastTrace(null);
    setDemoSession(null);
  }

  function handleLoadDemo() {
    setApiKey(DEMO_API_KEY);
    setUserEmail(DEMO_EMAIL);
    setRequestId("");
    setOtp("");
    setSendStatus(null);
    setVerifyStatus(null);
    setSecondsLeft(0);
    setLastTrace(null);
    setDemoSession(null);
  }

  async function copyRequestId() {
    if (!requestId) return;
    await navigator.clipboard.writeText(requestId);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 1500);
  }

  async function copyTraceJson() {
    if (!lastTrace) return;
    const text = JSON.stringify(
      inspectorTab === "response" ? lastTrace.data : lastTrace.sent,
      null,
      2
    );
    await navigator.clipboard.writeText(text);
    setCopiedJson(true);
    setTimeout(() => setCopiedJson(false), 1500);
  }

  async function handleSendOtp(e) {
    e.preventDefault();
    setSendStatus(null);
    setVerifyStatus(null);

    if (!apiKey.trim() || !userEmail.trim()) {
      setSendStatus({
        ok: false,
        text: "API key and recipient email are required.",
      });
      return;
    }

    const payload = {
      apiKey: apiKey.trim(),
      userEmail: userEmail.trim(),
    };

    setSending(true);
    const start = performance.now();

    if (payload.apiKey === DEMO_API_KEY) {
      await new Promise((r) => setTimeout(r, 320));
      const fakeOtp = String(Math.floor(100000 + Math.random() * 900000));
      const fakeReqId = `demo_req_${Math.random().toString(16).slice(2, 10)}`;
      const fakeRes = {
        success: true,
        message: "OTP email accepted by SMTP server (demo)",
        requestId: fakeReqId,
        expiresIn: 300,
      };
      const ms = Math.round(performance.now() - start);

      setDemoSession({
        requestId: fakeReqId,
        otp: fakeOtp,
        userEmail: payload.userEmail,
        expiresAt: Date.now() + 5 * 60 * 1000,
        attempts: 0,
      });
      setRequestId(fakeReqId);
      setOtp("");
      setSecondsLeft(300);
      setLastTrace({
        endpoint: "POST /api/send (demo)",
        status: 200,
        ms,
        sent: { ...payload, apiKey: `${payload.apiKey.slice(0, 14)}...` },
        data: fakeRes,
      });
      setSendStatus({
        ok: true,
        text: `Demo OTP generated (${fakeOtp}). Enter it in step 2—or try a wrong code to test failure handling.`,
      });
      setSending(false);
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/api/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      const ms = Math.round(performance.now() - start);

      setLastTrace({
        endpoint: "POST /api/send",
        status: res.status,
        ms,
        sent: { ...payload, apiKey: `${payload.apiKey.slice(0, 10)}...` },
        data,
      });

      if (!res.ok || !data.success) {
        setSendStatus({
          ok: false,
          text: data.message || "Failed to send OTP.",
        });
        return;
      }

      setRequestId(data.requestId);
      setSecondsLeft(data.expiresIn || 300);
      setSendStatus({
        ok: true,
        text: `OTP sent. requestId auto-filled (${data.expiresIn}s validity).`,
      });
    } catch {
      setSendStatus({ ok: false, text: "Network error calling /api/send." });
    } finally {
      setSending(false);
    }
  }

  async function handleVerifyOtp(e) {
    e.preventDefault();
    setVerifyStatus(null);

    if (!apiKey.trim() || !requestId.trim() || !otp.trim()) {
      setVerifyStatus({
        ok: false,
        text: "API key, requestId, and 6-digit OTP are required.",
      });
      return;
    }

    const payload = {
      apiKey: apiKey.trim(),
      requestId: requestId.trim(),
      otp: otp.trim(),
    };

    setVerifying(true);
    const start = performance.now();

    if (payload.apiKey === DEMO_API_KEY) {
      await new Promise((r) => setTimeout(r, 240));
      const ms = Math.round(performance.now() - start);
      const maskedSent = {
        ...payload,
        apiKey: `${payload.apiKey.slice(0, 14)}...`,
      };

      let status = 200;
      let data;

      if (!demoSession || demoSession.requestId !== payload.requestId) {
        status = 404;
        data = { success: false, message: "OTP request not found" };
      } else if (Date.now() >= demoSession.expiresAt || secondsLeft <= 0) {
        status = 400;
        data = { success: false, message: "OTP expired" };
      } else if (demoSession.attempts >= 5) {
        status = 429;
        data = {
          success: false,
          message: "Too many failed attempts. Request a new OTP.",
        };
      } else if (demoSession.otp !== payload.otp) {
        const nextAttempts = demoSession.attempts + 1;
        setDemoSession({ ...demoSession, attempts: nextAttempts });
        status = 400;
        data = {
          success: false,
          message: `Invalid OTP (attempt ${nextAttempts}/5)`,
        };
      } else {
        data = {
          success: true,
          message: "OTP verified successfully",
          userEmail: demoSession.userEmail,
        };
        setDemoSession(null);
        setSecondsLeft(0);
      }

      setLastTrace({
        endpoint: "POST /api/verify (demo)",
        status,
        ms,
        sent: maskedSent,
        data,
      });

      if (status === 200) {
        setVerifyStatus({
          ok: true,
          text: `Verified ${data.userEmail}. Demo OTP deleted immediately.`,
        });
      } else {
        setVerifyStatus({ ok: false, text: data.message });
      }
      setVerifying(false);
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/api/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      const ms = Math.round(performance.now() - start);

      setLastTrace({
        endpoint: "POST /api/verify",
        status: res.status,
        ms,
        sent: { ...payload, apiKey: `${payload.apiKey.slice(0, 10)}...` },
        data,
      });

      if (!res.ok || !data.success) {
        setVerifyStatus({
          ok: false,
          text: data.message || "Verification failed.",
        });
        return;
      }

      setSecondsLeft(0);
      setVerifyStatus({
        ok: true,
        text: `Verified ${data.userEmail}. OTP record deleted from DB.`,
      });
    } catch {
      setVerifyStatus({ ok: false, text: "Network error calling /api/verify." });
    } finally {
      setVerifying(false);
    }
  }

  const stage = verifyStatus?.ok
    ? "verified"
    : sending
      ? "sending"
      : verifying
        ? "verifying"
        : requestId && secondsLeft > 0
          ? "awaiting"
          : "ready";

  const statusMeta = {
    ready: { label: "READY TO TEST", dot: "bg-emerald-400" },
    sending: { label: "DISPATCHING SMTP...", dot: "bg-stone-200" },
    awaiting: { label: "OTP LIVE · AWAITING CODE", dot: "bg-amber-300" },
    verifying: { label: "CHECKING OTP...", dot: "bg-stone-200" },
    verified: { label: "VERIFIED & PURGED", dot: "bg-emerald-400" },
  }[stage];

  const ringProgress = secondsLeft > 0 ? secondsLeft / 300 : 0;

  const content = (
    <section
      id="playground"
      className={
        standalone
          ? "flex flex-col gap-6"
          : "flex flex-col gap-6 border-t border-zinc-800/80 py-10"
      }
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <span className="font-mono text-[10.5px] uppercase tracking-widest text-zinc-500">
            Interactive Playground
          </span>
          <h1 className="font-heading text-2xl font-medium text-zinc-100 sm:text-3xl">
            Test Send & Verify Live
          </h1>
          <p className="max-w-xl text-[13px] leading-relaxed text-zinc-400">
            Run real requests against{" "}
            <code className="text-zinc-300">{API_BASE_URL}</code> and inspect
            live timing, countdown, and JSON output.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-zinc-800 bg-[#111113] px-2.5 py-1.5 text-[11px] text-zinc-400 transition-colors hover:border-zinc-700 hover:text-zinc-200"
        >
          <ArrowPathIcon className="h-3.5 w-3.5" />
          <span>Reset Session</span>
        </button>
      </div>

      {/* Demo Credentials & Sandbox Bar (above READY TO TEST) */}
      <div className="flex flex-col gap-3 rounded-lg border border-zinc-800 bg-[#111113] p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              <span className="font-mono text-[10.5px] uppercase tracking-wider text-zinc-200">
                Try With Your Own Key or Demo Sandbox
              </span>
            </div>
            <p className="text-[12px] text-zinc-400">
              Use your own registered SMTP key below, or load our demo
              credentials to test the 5-minute OTP lifecycle and invalid-attempt
              protection right here.
            </p>
          </div>

          <button
            type="button"
            onClick={handleLoadDemo}
            className="shrink-0 cursor-pointer rounded bg-stone-200 px-3 py-1.5 text-[11px] font-medium text-zinc-950 transition-opacity hover:opacity-90"
          >
            Load Demo Credentials
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-zinc-800/80 pt-2.5 font-mono text-[11px] text-zinc-400">
          <span>
            Demo Key:{" "}
            <code className="text-zinc-200">{DEMO_API_KEY}</code>
          </span>
          <span>
            Demo Email:{" "}
            <code className="text-zinc-200">{DEMO_EMAIL}</code>
          </span>
        </div>

        {demoSession && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded border border-zinc-800 bg-[#0b0b0c] px-3 py-2">
            <div className="flex flex-wrap items-center gap-3 font-mono text-[11px]">
              <span className="text-zinc-400">
                Demo OTP:{" "}
                <strong className="tracking-widest text-emerald-300">
                  {demoSession.otp}
                </strong>
              </span>
              <span className="text-zinc-400">
                Attempts:{" "}
                <span className="text-zinc-200">{demoSession.attempts}/5</span>
              </span>
              <span className="text-[10.5px] text-zinc-400">
                (Enter wrong digits like 000000 to test invalid OTP &amp; 429 lock)
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setOtp(demoSession.otp)}
                className="cursor-pointer rounded border border-zinc-700 bg-zinc-900 px-2 py-0.5 font-mono text-[10px] text-emerald-300 hover:bg-zinc-800"
              >
                Fill Valid OTP
              </button>
              <button
                type="button"
                onClick={() => setOtp("000000")}
                className="cursor-pointer rounded border border-zinc-800 bg-[#111113] px-2 py-0.5 font-mono text-[10px] text-zinc-300 hover:border-zinc-700"
              >
                Try Invalid (000000)
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Live Playground Telemetry & Step Flow Bar */}
      <div className="flex flex-col gap-3 rounded-lg border border-zinc-800 bg-[#111113] p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* Live pulsing status indicator */}
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2 items-center justify-center">
              <motion.span
                animate={{ scale: [1, 2.2, 1], opacity: [0.75, 0, 0.75] }}
                transition={{
                  duration: stage === "sending" || stage === "verifying" ? 0.9 : 2,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className={`absolute h-2 w-2 rounded-full ${statusMeta.dot}`}
              />
              <span className={`relative h-1.5 w-1.5 rounded-full ${statusMeta.dot}`} />
            </span>
            <span className="font-mono text-[10.5px] tracking-wider text-zinc-300">
              {statusMeta.label}
            </span>
          </div>

          {/* 3-node live connector strip */}
          <div className="flex items-center gap-2 font-mono text-[10px]">
            <span
              className={`rounded border px-2 py-0.5 transition-colors ${
                stage === "sending" || stage === "ready"
                  ? "border-zinc-600 bg-[#18181b] text-stone-100"
                  : "border-zinc-800 text-zinc-400"
              }`}
            >
              01 Send
            </span>

            <div className="relative h-[1px] w-6 overflow-hidden bg-zinc-800">
              <motion.span
                animate={{ left: ["-40%", "110%"] }}
                transition={{ duration: 1.4, repeat: Infinity, ease: "linear" }}
                className="absolute top-0 h-[1px] w-3 bg-stone-300"
              />
            </div>

            <span
              className={`rounded border px-2 py-0.5 transition-colors ${
                stage === "awaiting" || stage === "verifying"
                  ? "border-zinc-600 bg-[#18181b] text-stone-100"
                  : "border-zinc-800 text-zinc-400"
              }`}
            >
              02 Verify
            </span>

            <div className="relative h-[1px] w-6 overflow-hidden bg-zinc-800">
              <motion.span
                animate={{ left: ["-40%", "110%"] }}
                transition={{
                  duration: 1.4,
                  repeat: Infinity,
                  delay: 0.4,
                  ease: "linear",
                }}
                className="absolute top-0 h-[1px] w-3 bg-stone-300"
              />
            </div>

            <span
              className={`rounded border px-2 py-0.5 transition-colors ${
                stage === "verified"
                  ? "border-emerald-900/70 bg-emerald-950/30 text-emerald-300"
                  : "border-zinc-800 text-zinc-500"
              }`}
            >
              03 Purged
            </span>
          </div>

          {/* Live animated circular SVG countdown when OTP active */}
          {secondsLeft > 0 && (
            <div className="flex items-center gap-1.5 rounded border border-zinc-800 bg-[#0b0b0c] px-2 py-0.5">
              <svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true">
                <circle
                  cx="10"
                  cy="10"
                  r="7"
                  fill="none"
                  stroke="#27272a"
                  strokeWidth="2"
                />
                <motion.circle
                  cx="10"
                  cy="10"
                  r="7"
                  fill="none"
                  stroke="#e7e5e4"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeDasharray={44}
                  strokeDashoffset={44 * (1 - ringProgress)}
                  transform="rotate(-90 10 10)"
                />
              </svg>
              <span className="font-mono text-[11px] text-stone-200">
                {formatTime(secondsLeft)}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Send & Verify Form Cards */}
      <div className="flex flex-col gap-4 md:flex-row">
        <FadeUp className="flex flex-1">
          <form
            onSubmit={handleSendOtp}
            className={`relative flex flex-1 flex-col justify-between overflow-hidden rounded-lg border bg-[#111113] p-5 transition-colors ${
              stage === "ready" || stage === "sending"
                ? "border-zinc-700/80"
                : "border-zinc-800"
            }`}
          >
            {/* Subtle top live loading beam while sending */}
            {sending && (
              <motion.div
                initial={{ x: "-100%" }}
                animate={{ x: "100%" }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="absolute top-0 left-0 h-[1.5px] w-1/2 bg-stone-200"
              />
            )}

            <div className="flex flex-col gap-3.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-medium text-zinc-200">
                  <PaperAirplaneIcon className="h-3.5 w-3.5 text-zinc-400" />
                  <span className="font-heading">1. Send OTP</span>
                </div>
                <span className="font-mono text-[10px] text-zinc-500">
                  POST /api/send
                </span>
              </div>

              <div>
                <label className="mb-1 block text-[11px] text-zinc-400">
                  API Key
                </label>
                <input
                  type="text"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="optx_..."
                  className="w-full rounded border border-zinc-800 bg-[#0b0b0c] px-2.5 py-1.5 font-mono text-xs text-zinc-100 placeholder-zinc-600 outline-none focus:border-zinc-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] text-zinc-400">
                  Recipient Email (userEmail)
                </label>
                <input
                  type="email"
                  value={userEmail}
                  onChange={(e) => setUserEmail(e.target.value)}
                  placeholder="user@example.com"
                  className="w-full rounded border border-zinc-800 bg-[#0b0b0c] px-2.5 py-1.5 text-xs text-zinc-100 placeholder-zinc-600 outline-none focus:border-zinc-500"
                />
              </div>

              <AnimatePresence>
                {sendStatus && (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className={`flex items-start gap-1.5 rounded border px-2.5 py-1.5 text-[11px] ${
                      sendStatus.ok
                        ? "border-emerald-900/60 bg-emerald-950/30 text-emerald-300"
                        : "border-red-900/60 bg-red-950/30 text-red-300"
                    }`}
                  >
                    {sendStatus.ok ? (
                      <CheckCircleIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    ) : (
                      <ExclamationCircleIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    )}
                    <span>{sendStatus.text}</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <motion.button
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.99 }}
              type="submit"
              disabled={sending}
              className="mt-4 w-full cursor-pointer rounded border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-100 transition-colors hover:bg-zinc-800 disabled:opacity-60"
            >
              {sending ? "Sending OTP..." : "Send Test OTP"}
            </motion.button>
          </form>
        </FadeUp>

        <FadeUp delay={0.08} className="flex flex-1">
          <form
            onSubmit={handleVerifyOtp}
            className={`relative flex flex-1 flex-col justify-between overflow-hidden rounded-lg border bg-[#111113] p-5 transition-colors ${
              stage === "awaiting" || stage === "verifying"
                ? "border-zinc-700/80"
                : "border-zinc-800"
            }`}
          >
            {verifying && (
              <motion.div
                initial={{ x: "-100%" }}
                animate={{ x: "100%" }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="absolute top-0 left-0 h-[1.5px] w-1/2 bg-stone-200"
              />
            )}

            <div className="flex flex-col gap-3.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-medium text-zinc-200">
                  <ShieldCheckIcon className="h-3.5 w-3.5 text-zinc-400" />
                  <span className="font-heading">2. Verify OTP</span>
                </div>
                <span className="font-mono text-[10px] text-zinc-500">
                  POST /api/verify
                </span>
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="text-[11px] text-zinc-400">
                    Request ID (requestId)
                  </label>
                  {requestId && (
                    <button
                      type="button"
                      onClick={copyRequestId}
                      className="inline-flex cursor-pointer items-center gap-1 font-mono text-[10px] text-zinc-400 hover:text-zinc-200"
                    >
                      {copiedId ? (
                        <>
                          <CheckIcon className="h-3 w-3 text-emerald-400" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <ClipboardDocumentIcon className="h-3 w-3" />
                          <span>Copy ID</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  value={requestId}
                  onChange={(e) => setRequestId(e.target.value)}
                  placeholder="Auto-filled after /api/send"
                  className="w-full rounded border border-zinc-800 bg-[#0b0b0c] px-2.5 py-1.5 font-mono text-xs text-zinc-100 placeholder-zinc-600 outline-none focus:border-zinc-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] text-zinc-400">
                  6-Digit OTP
                </label>
                <input
                  type="text"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="123456"
                  className="w-full rounded border border-zinc-800 bg-[#0b0b0c] px-2.5 py-1.5 font-mono text-xs tracking-widest text-zinc-100 placeholder-zinc-600 outline-none focus:border-zinc-500"
                />
              </div>

              <AnimatePresence>
                {verifyStatus && (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className={`flex items-start gap-1.5 rounded border px-2.5 py-1.5 text-[11px] ${
                      verifyStatus.ok
                        ? "border-emerald-900/60 bg-emerald-950/30 text-emerald-300"
                        : "border-red-900/60 bg-red-950/30 text-red-300"
                    }`}
                  >
                    {verifyStatus.ok ? (
                      <CheckCircleIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    ) : (
                      <ExclamationCircleIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    )}
                    <span>{verifyStatus.text}</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <motion.button
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.99 }}
              type="submit"
              disabled={verifying}
              className="mt-4 w-full cursor-pointer rounded bg-gradient-to-b from-stone-100 to-stone-300 px-3 py-1.5 text-xs font-medium text-zinc-950 transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {verifying ? "Verifying..." : "Verify Code"}
            </motion.button>
          </form>
        </FadeUp>
      </div>

      {/* Live Response / Request Inspector */}
      <FadeUp delay={0.12}>
        <div className="overflow-hidden rounded-lg border border-zinc-800 bg-[#111113]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800 px-3.5 py-2">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 text-[11px] text-zinc-300">
                <CommandLineIcon className="h-3.5 w-3.5 text-zinc-400" />
                <span className="font-mono">Live Inspector</span>
              </div>

              <div className="flex items-center gap-1 rounded border border-zinc-800 bg-[#0b0b0c] p-0.5 font-mono text-[10px]">
                <button
                  type="button"
                  onClick={() => setInspectorTab("response")}
                  className={`cursor-pointer rounded px-2 py-0.5 transition-colors ${
                    inspectorTab === "response"
                      ? "bg-stone-200 font-medium text-zinc-950"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  Response
                </button>
                <button
                  type="button"
                  onClick={() => setInspectorTab("request")}
                  className={`cursor-pointer rounded px-2 py-0.5 transition-colors ${
                    inspectorTab === "request"
                      ? "bg-stone-200 font-medium text-zinc-950"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  Sent Body
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2 font-mono text-[10.5px]">
              {lastTrace ? (
                <>
                  <span className="text-zinc-400">{lastTrace.endpoint}</span>
                  <span
                    className={`rounded border px-1.5 py-0.5 ${
                      lastTrace.status < 300
                        ? "border-emerald-900/60 bg-emerald-950/30 text-emerald-300"
                        : "border-red-900/60 bg-red-950/30 text-red-300"
                    }`}
                  >
                    {lastTrace.status}
                  </span>
                  <span className="text-zinc-500">{lastTrace.ms}ms</span>
                  <button
                    type="button"
                    onClick={copyTraceJson}
                    className="inline-flex cursor-pointer items-center gap-1 rounded border border-zinc-800 px-2 py-0.5 text-[10px] text-zinc-300 hover:bg-zinc-800"
                  >
                    {copiedJson ? (
                      <CheckIcon className="h-3 w-3 text-emerald-400" />
                    ) : (
                      <ClipboardDocumentIcon className="h-3 w-3" />
                    )}
                    <span>{copiedJson ? "Copied" : "Copy"}</span>
                  </button>
                </>
              ) : (
                <span className="text-zinc-500">Waiting for request...</span>
              )}
            </div>
          </div>

          <div className="bg-[#0b0b0c] p-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${lastTrace?.endpoint || "empty"}-${inspectorTab}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
              >
                <CodeBlock
                  code={
                    lastTrace
                      ? JSON.stringify(
                          inspectorTab === "response"
                            ? lastTrace.data
                            : lastTrace.sent,
                          null,
                          2
                        )
                      : '{\n  "hint": "Send a test OTP above to inspect live response JSON, status code, and latency."\n}'
                  }
                />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </FadeUp>
    </section>
  );

  return standalone ? <PageWrapper>{content}</PageWrapper> : content;
}

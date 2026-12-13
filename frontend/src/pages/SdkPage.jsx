import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRightIcon,
  ArrowTopRightOnSquareIcon,
  BoltIcon,
  CheckIcon,
  CircleStackIcon,
  ClipboardDocumentIcon,
  ClockIcon,
  CodeBracketIcon,
  CommandLineIcon,
  LockClosedIcon,
  ShieldCheckIcon,
} from "@heroicons/react/24/outline";
import CodeBlock from "../components/CodeBlock";
import { AnimatedPerimeterCard, FadeUp, PageWrapper } from "../components/MotionPrimitives";

const INSTALL_CMD = "npm install otpx-sdk";

const RAW_FETCH_CODE = `// Manual headers, URLs & error checks
const url = "https://otp-x.vercel.app";
const sendRes = await fetch(\`\${url}/api/send\`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    apiKey: process.env.OTPX_API_KEY,
    userEmail: "user@example.com",
  }),
});
const sendData = await sendRes.json();
if (!sendRes.ok) throw new Error(sendData.message);

const verifyRes = await fetch(\`\${url}/api/verify\`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    apiKey: process.env.OTPX_API_KEY,
    requestId: sendData.requestId,
    otp: "482910",
  }),
});
const result = await verifyRes.json();`;

const SDK_CODE = `// Zero boilerplate, built-in timeout & errors
import OtpX from "otpx-sdk";

const otpx = new OtpX(process.env.OTPX_API_KEY);

// 1. Send 6-digit OTP email
const { requestId } = await otpx.send(
  "user@example.com"
);

// 2. Verify code submitted by the user
const result = await otpx.verify(requestId, "482910");`;

const EXPRESS_EXAMPLE = `import OtpX from "otpx-sdk";

const otpx = new OtpX(process.env.OTPX_API_KEY);

app.post("/auth/verify", async (req, res) => {
  try {
    const { requestId, otp } = req.body;
    const data = await otpx.verify(requestId, otp);
    return res.json({ verified: true, ...data });
  } catch (err) {
    // Throws server message (400 / 401 / 429)
    return res.status(400).json({
      success: false,
      message: err.message,
    });
  }
});`;

const TYPES_CODE = `export interface SendOtpResponse {
  success: boolean;
  message: string;
  requestId: string;
  expiresIn: number;
}

export interface VerifyOtpResponse {
  success: boolean;
  message: string;
  userEmail: string;
}

export default class OtpX {
  constructor(apiKey: string);
  send(email: string): Promise<SendOtpResponse>;
  verify(
    requestId: string,
    otp: string | number
  ): Promise<VerifyOtpResponse>;
}`;

const BENCHMARK_TIERS = [
  {
    tag: "DIY Nodemailer + Auth Logic",
    lines: "~160",
    unit: "lines",
    devTime: "~2–3 hrs setup",
    detail: "SMTP transport, crypto OTP, MongoDB schema + TTL, retry cap, send/verify routes.",
    highlight: false,
  },
  {
    tag: "otpX REST API (2 fetch calls)",
    lines: "23",
    unit: "lines",
    devTime: "~15 min setup",
    detail: "Manual fetch headers, JSON parsing, requestId wiring, and HTTP status error checks.",
    highlight: false,
  },
  {
    tag: "otpx-sdk (Node.js)",
    lines: "3",
    unit: "lines",
    devTime: "< 5 min setup",
    detail: "new OtpX(key), otpx.send(email), and otpx.verify(requestId, otp).",
    highlight: true,
  },
];

const IMPACT_SUMMARY = [
  {
    eyebrow: "VS DIY NODEMAILER",
    value: "98%",
    title: "Less OTP Boilerplate",
    note: "Replaces ~160 lines of transport, TTL, and retry code with 3 SDK lines.",
  },
  {
    eyebrow: "VS RAW REST FETCH",
    value: "87%",
    title: "Less Integration Code",
    note: "Skips 23 lines of manual headers, JSON parsing, and status checks.",
  },
  {
    eyebrow: "DEV TIME SAVED",
    value: "5 min",
    title: "Setup Time",
    note: "Down from ~2–3 hours of wiring SMTP, OTP schemas, and lockouts.",
  },
];

const SDK_BENEFITS = [
  {
    icon: CircleStackIcon,
    title: "No OTP DB Collection",
    desc: "Skip creating MongoDB OTP schemas, TTL indexes, or cleanup cron jobs—otpX stores and purges codes automatically.",
  },
  {
    icon: BoltIcon,
    title: "Zero Nodemailer Setup",
    desc: "No transporter debugging, TLS port flags (587/465), or email template plumbing inside your app backend.",
  },
  {
    icon: LockClosedIcon,
    title: "Built-In Lockout & Expiry",
    desc: "5-minute TTL, 5-attempt brute-force lockout (429), and IP rate limiting run server-side out of the box.",
  },
  {
    icon: ClockIcon,
    title: "0 Deps & Included Types",
    desc: "Uses native Node.js >= 22 fetch with 30s timeout handling and ready-to-use TypeScript types (index.d.ts).",
  },
];

const SDK_METHODS = [
  {
    step: "01",
    signature: "new OtpX(apiKey)",
    desc: "Creates an authenticated client using your Dashboard optx_... key. Throws immediately if apiKey is missing or empty.",
    returnCode: `const otpx = new OtpX(process.env.OTPX_API_KEY);`,
  },
  {
    step: "02",
    signature: "otpx.send(email)",
    desc: "Dispatches a 6-digit OTP through your registered SMTP via POST /api/send with a 30s request timeout.",
    returnCode: `{\n  "success": true,\n  "message": "OTP email accepted by SMTP server",\n  "requestId": "7d1a-...",\n  "expiresIn": 300\n}`,
  },
  {
    step: "03",
    signature: "otpx.verify(requestId, otp)",
    desc: "Validates the 6-digit code (accepts string or number) via POST /api/verify, enforces 5m TTL & 5-try cap, and purges the OTP on match.",
    returnCode: `{\n  "success": true,\n  "message": "OTP verified successfully",\n  "userEmail": "user@example.com"\n}`,
  },
];

export default function SdkPage({ apiKey }) {
  const [copiedInstall, setCopiedInstall] = useState(false);
  const [copiedSdk, setCopiedSdk] = useState(false);

  async function copyInstall() {
    await navigator.clipboard.writeText(INSTALL_CMD);
    setCopiedInstall(true);
    window.setTimeout(() => setCopiedInstall(false), 1800);
  }

  async function copySdkCode() {
    const code = apiKey
      ? SDK_CODE.replace("process.env.OTPX_API_KEY", `"${apiKey}"`)
      : SDK_CODE;
    await navigator.clipboard.writeText(code);
    setCopiedSdk(true);
    window.setTimeout(() => setCopiedSdk(false), 1800);
  }

  return (
    <PageWrapper className="flex flex-col gap-10 py-10">
      {/* Header + Install Strip */}
      <header className="flex flex-col gap-5 border-b border-zinc-800/80 pb-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-widest text-zinc-400">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            <span>Official Node.js SDK</span>
            <span className="text-zinc-600">&mdash;</span>
            <span className="text-emerald-400">v0.1.0 on npm</span>
          </div>

          <div className="flex flex-wrap items-center gap-2 font-mono text-[10.5px] text-zinc-400">
            <span className="rounded border border-zinc-800 bg-[#111113] px-2 py-0.5">
              Node &gt;= 22
            </span>
            <span className="rounded border border-zinc-800 bg-[#111113] px-2 py-0.5">
              ESM + TS Types
            </span>
            <span className="rounded border border-zinc-800 bg-[#111113] px-2 py-0.5">
              0 Dependencies
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <h1 className="font-heading text-3xl font-semibold text-stone-100 sm:text-4xl">
            otpx-sdk
          </h1>
          <p className="max-w-2xl text-[13.5px] leading-relaxed text-zinc-400">
            The official lightweight Node.js SDK for otpX. Drop your Dashboard API
            key into <code className="text-zinc-200">new OtpX(apiKey)</code> and
            run email OTP send &amp; verification in two clean async calls.
          </p>
        </div>

        {/* Install terminal strip + CTAs */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 items-center justify-between gap-3 rounded-lg border border-zinc-800 bg-[#111113] px-3.5 py-2.5 sm:max-w-md">
            <div className="flex items-center gap-2.5 font-mono text-xs">
              <CommandLineIcon className="h-4 w-4 shrink-0 text-emerald-400" />
              <span className="text-zinc-200">{INSTALL_CMD}</span>
            </div>
            <button
              type="button"
              onClick={copyInstall}
              className="inline-flex cursor-pointer items-center gap-1 rounded border border-zinc-800 bg-[#0b0b0c] px-2.5 py-1 font-mono text-[10.5px] text-zinc-300 transition-colors hover:border-emerald-400/40 hover:text-emerald-400"
            >
              {copiedInstall ? (
                <>
                  <CheckIcon className="h-3.5 w-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copied</span>
                </>
              ) : (
                <>
                  <ClipboardDocumentIcon className="h-3.5 w-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/register"
              className="inline-flex items-center gap-1.5 rounded bg-gradient-to-b from-stone-100 to-stone-300 px-3.5 py-2 text-xs font-medium text-zinc-950 transition-opacity hover:opacity-90"
            >
              <span>Get API Key</span>
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </Link>
            <a
              href="https://www.npmjs.com/package/otpx-sdk"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded border border-zinc-800 bg-[#111113] px-3.5 py-2 text-xs text-zinc-300 transition-colors hover:border-zinc-700 hover:text-emerald-400"
            >
              <span>npm Package</span>
              <ArrowTopRightOnSquareIcon className="h-3.5 w-3.5" />
            </a>
            <Link
              to="/docs"
              className="inline-flex items-center rounded border border-zinc-800 bg-transparent px-3.5 py-2 text-xs text-zinc-400 transition-colors hover:border-zinc-700 hover:text-zinc-200"
            >
              REST Docs
            </Link>
          </div>
        </div>
      </header>

      {/* Numeric Benchmark + All 7 Benefits under Code & Setup Efficiency */}
      <FadeUp className="flex flex-col gap-6 border-b border-zinc-800/80 pb-8">
        <div className="flex flex-col gap-1">
          <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-500">
            Developer Benchmark
          </span>
          <h2 className="font-heading text-xl font-medium text-stone-100">
            Code &amp; Setup Efficiency
          </h2>
          <p className="text-[12.5px] text-zinc-400">
            Realistic comparison from building a DIY Nodemailer OTP pipeline to calling{" "}
            <code className="text-zinc-300">otpx-sdk</code>.
          </p>
        </div>

        {/* Row 1: Line count comparison */}
        <div className="flex flex-col gap-3 md:flex-row">
          {BENCHMARK_TIERS.map((tier) => (
            <div
              key={tier.tag}
              className="flex flex-1 flex-col justify-between gap-3 rounded-lg border border-zinc-800 bg-[#111113] p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10.5px] text-zinc-400">
                  {tier.tag}
                </span>
                <span
                  className={`font-mono text-[10px] ${tier.highlight ? "text-emerald-400" : "text-zinc-500"
                    }`}
                >
                  {tier.devTime}
                </span>
              </div>

              <div className="flex items-baseline gap-1.5">
                <span
                  className={`font-heading text-3xl font-semibold tabular-nums ${tier.highlight ? "text-emerald-400" : "text-stone-100"
                    }`}
                >
                  {tier.lines}
                </span>
                <span className="font-mono text-xs text-zinc-400">
                  {tier.unit}
                </span>
              </div>

              <p className="text-[12px] leading-relaxed text-zinc-400">
                {tier.detail}
              </p>
            </div>
          ))}
        </div>

        {/* Benefits of otpx-sdk: 3 highlighted horizontally (animated border) + 4 vertical static list */}
        <div className="flex flex-col gap-3 pt-1">
          <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-500">
            Benefits of otpx-sdk
          </span>

          {/* Top 3 highlighted benefits in minimal-height horizontal row with consistent animated green border */}
          <AnimatedPerimeterCard
            showDividers
            className="divide-y divide-zinc-800/70 md:flex-row md:divide-x md:divide-y-0"
          >
            {IMPACT_SUMMARY.map((item) => (
              <div
                key={item.eyebrow}
                className="flex flex-1 items-baseline gap-3 px-4 py-3"
              >
                <span className="font-heading shrink-0 text-xl font-semibold tabular-nums text-emerald-400">
                  {item.value}
                </span>
                <div className="flex flex-col gap-0.5">
                  <h3 className="font-heading text-xs font-medium text-stone-100">
                    {item.title}
                  </h3>
                  <p className="text-[11px] leading-snug text-zinc-400">
                    {item.note}
                  </p>
                </div>
              </div>
            ))}
          </AnimatedPerimeterCard>

          {/* Remaining 4 benefits in static FAQ-style vertical list (always open, no boxes) */}
          <div className="flex flex-col divide-y divide-zinc-800/70">
            {SDK_BENEFITS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex flex-col gap-1.5 py-3 first:pt-1 last:pb-0 sm:flex-row sm:items-baseline sm:gap-6"
                >
                  <div className="flex shrink-0 items-center gap-2.5 sm:w-56">
                    <span className="font-mono text-[11px] text-zinc-500">
                      0{idx + 1}
                    </span>
                    <Icon className="h-3.5 w-3.5 shrink-0 text-emerald-400/90" />
                    <h3 className="font-heading text-[12.5px] font-medium text-stone-100">
                      {item.title}
                    </h3>
                  </div>
                  <p className="text-[12px] leading-relaxed text-zinc-400">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </FadeUp>

      {/* Side-by-Side Comparison: Raw Fetch vs otpx-sdk */}
      <FadeUp className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-500">
            Code Comparison
          </span>
          <h2 className="font-heading text-xl font-medium text-stone-100">
            Raw REST vs otpx-sdk
          </h2>
        </div>

        <div className="flex flex-col gap-4 lg:flex-row">
          <div className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-lg border border-zinc-800 bg-[#111113]">
            <div className="flex items-center justify-between border-b border-zinc-800 px-3.5 py-2.5">
              <span className="font-mono text-[11px] text-zinc-400">
                Without SDK · Raw fetch()
              </span>
              <span className="font-mono text-[10px] text-zinc-500">23 lines</span>
            </div>
            <div className="flex-1 bg-[#0b0b0c] p-3.5">
              <CodeBlock code={RAW_FETCH_CODE} className="text-[10.5px] leading-[1.5]" />
            </div>
          </div>

          <div className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-lg border border-zinc-800 bg-[#111113]">
            <div className="flex items-center justify-between border-b border-zinc-800 px-3.5 py-2.5">
              <div className="flex items-center gap-2 font-mono text-[11px] text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                <span>With otpx-sdk · Clean &amp; Typed</span>
              </div>
              <button
                type="button"
                onClick={copySdkCode}
                className="inline-flex cursor-pointer items-center gap-1 rounded border border-zinc-800 bg-[#0b0b0c] px-2 py-0.5 font-mono text-[10.5px] text-zinc-300 transition-colors hover:border-emerald-400/40 hover:text-emerald-400"
              >
                {copiedSdk ? (
                  <>
                    <CheckIcon className="h-3 w-3 text-emerald-400" />
                    <span className="text-emerald-400">Copied</span>
                  </>
                ) : (
                  <>
                    <ClipboardDocumentIcon className="h-3 w-3" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
            <div className="flex-1 bg-[#0b0b0c] p-3.5">
              <CodeBlock
                code={
                  apiKey
                    ? SDK_CODE.replace("process.env.OTPX_API_KEY", `"${apiKey}"`)
                    : SDK_CODE
                }
                className="text-[10.5px] leading-[1.5]"
              />
            </div>
          </div>
        </div>
      </FadeUp>

      {/* SDK API Reference */}
      <FadeUp className="flex flex-col gap-4 border-t border-zinc-800/80 pt-8">
        <div className="flex flex-col gap-1">
          <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-500">
            SDK API Reference
          </span>
          <h2 className="font-heading text-xl font-medium text-stone-100">
            Methods &amp; Return Values
          </h2>
        </div>

        <div className="flex flex-col divide-y divide-zinc-800/80 rounded-lg border border-zinc-800 bg-[#111113]">
          {SDK_METHODS.map((m) => (
            <div
              key={m.step}
              className="flex flex-col gap-4 p-5 lg:flex-row lg:items-start lg:justify-between"
            >
              <div className="flex flex-col gap-1.5 lg:w-5/12">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10.5px] text-emerald-400">
                    {m.step}
                  </span>
                  <h3 className="font-mono text-sm font-medium text-stone-100">
                    {m.signature}
                  </h3>
                </div>
                <p className="text-[12.5px] leading-relaxed text-zinc-400">
                  {m.desc}
                </p>
              </div>

              <div className="min-w-0 rounded border border-zinc-800 bg-[#0b0b0c] p-3 lg:w-6/12">
                <CodeBlock code={m.returnCode} className="text-[10.5px] leading-[1.5]" />
              </div>
            </div>
          ))}
        </div>
      </FadeUp>

      {/* Express Integration + TypeScript Types */}
      <FadeUp className="flex flex-col gap-4 border-t border-zinc-800/80 pt-8">
        <div className="flex flex-col gap-1">
          <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-500">
            Production Usage
          </span>
          <h2 className="font-heading text-xl font-medium text-stone-100">
            Error Handling &amp; TypeScript Types
          </h2>
        </div>

        <div className="flex flex-col gap-4 lg:flex-row">
          <div className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-lg border border-zinc-800 bg-[#111113]">
            <div className="flex items-center gap-2 border-b border-zinc-800 px-3.5 py-2.5 font-mono text-[11px] text-zinc-300">
              <CodeBracketIcon className="h-3.5 w-3.5 text-zinc-400" />
              <span>Express Route + Error Handling</span>
            </div>
            <div className="flex-1 bg-[#0b0b0c] p-3.5">
              <CodeBlock code={EXPRESS_EXAMPLE} className="text-[10.5px] leading-[1.5]" />
            </div>
          </div>

          <div className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-lg border border-zinc-800 bg-[#111113]">
            <div className="flex items-center gap-2 border-b border-zinc-800 px-3.5 py-2.5 font-mono text-[11px] text-zinc-300">
              <CodeBracketIcon className="h-3.5 w-3.5 text-zinc-400" />
              <span>Included Types (index.d.ts)</span>
            </div>
            <div className="flex-1 bg-[#0b0b0c] p-3.5">
              <CodeBlock code={TYPES_CODE} className="text-[10.5px] leading-[1.5]" />
            </div>
          </div>
        </div>
      </FadeUp>

      {/* Self-Verified Dogfooding Banner */}
      <FadeUp>
        <div className="flex flex-col justify-between gap-4 rounded-lg border border-emerald-400/30 bg-emerald-400/10 p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <ShieldCheckIcon className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
            <div className="flex flex-col gap-1">
              <h3 className="font-heading text-sm font-medium text-stone-100">
                Built &amp; Verified in Production on otpX
              </h3>
              <p className="text-[12.5px] leading-relaxed text-emerald-100/80">
                otpX&apos;s own developer account signup runs directly on{" "}
                <code className="font-mono text-emerald-300">otpx-sdk</code> —
                every new developer email is verified through the exact same SDK.
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              to="/signup"
              className="inline-flex items-center gap-1.5 rounded bg-emerald-400 px-3.5 py-2 text-xs font-medium text-zinc-950 transition-opacity hover:opacity-90"
            >
              <span>Try Signup Verification</span>
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </FadeUp>
    </PageWrapper>
  );
}

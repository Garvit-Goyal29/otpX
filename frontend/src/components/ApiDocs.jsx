import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ClipboardDocumentIcon,
  CheckIcon,
  CodeBracketIcon,
  SwatchIcon,
} from "@heroicons/react/24/outline";
import { API_BASE_URL } from "../config/api";
import { FadeUp, PageWrapper } from "./MotionPrimitives";
import CodeBlock from "./CodeBlock";

const CODE_THEMES = {
  dark: {
    label: "Dark",
    container: "border-zinc-800 bg-[#0b0b0c]",
    header: "border-zinc-800 bg-[#111113] text-zinc-400",
    copyBtn: "border-zinc-800 text-zinc-300 hover:bg-zinc-800",
  },
  slate: {
    label: "Slate",
    container: "border-slate-700/80 bg-[#0f172a]",
    header: "border-slate-700/80 bg-[#1e293b] text-slate-300",
    copyBtn: "border-slate-600 text-slate-200 hover:bg-slate-700",
  },
  light: {
    label: "Light",
    container: "border-zinc-300 bg-[#fafaf9]",
    header: "border-zinc-200 bg-[#f4f4f5] text-zinc-600",
    copyBtn: "border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-100",
  },
};

const OUTLINE = [
  { id: "getting-started", label: "Getting Started" },
  { id: "step-register", label: "1. Register SMTP" },
  { id: "step-send", label: "2. Send OTP" },
  { id: "step-verify", label: "3. Verify & Auth" },
  { id: "official-sdk", label: "Official SDK (v3)" },
  { id: "code-examples", label: "Code Examples" },
  { id: "reference", label: "API Reference" },
  { id: "status-codes", label: "Status Codes" },
];

const ENDPOINTS = [
  {
    method: "POST",
    path: "/api/registration",
    desc: "Verifies SMTP login live via Nodemailer and returns your unique API key.",
    req: '{\n  "smtpProvider": "gmail",\n  "smtpEmail": "app@gmail.com",\n  "appPass": "xxxx xxxx xxxx xxxx"\n}',
    res: '{\n  "success": true,\n  "message": "SMTP registered successfully",\n  "senderId": "674f...",\n  "apiKey": "optx_..."\n}',
  },
  {
    method: "POST",
    path: "/api/send",
    desc: "Generates a 6-digit OTP, emails it through your SMTP, and returns requestId.",
    req: '{\n  "apiKey": "optx_...",\n  "userEmail": "user@example.com"\n}',
    res: '{\n  "success": true,\n  "message": "OTP email accepted by SMTP server",\n  "requestId": "c1f8...",\n  "expiresIn": 300\n}',
  },
  {
    method: "POST",
    path: "/api/verify",
    desc: "Validates OTP (5m TTL, max 5 attempts), deletes it immediately, and returns userEmail.",
    req: '{\n  "apiKey": "optx_...",\n  "requestId": "c1f8...",\n  "otp": "482910"\n}',
    res: '{\n  "success": true,\n  "message": "OTP verified successfully",\n  "userEmail": "user@example.com"\n}',
  },
];

const STATUS_CODES = [
  { code: "200 / 201", meaning: "Request succeeded (OTP sent, verified, or SMTP registered)." },
  { code: "400", meaning: "Missing fields, unsupported provider, SMTP check failed, wrong OTP, or expired OTP." },
  { code: "401", meaning: "Invalid or inactive apiKey." },
  { code: "404", meaning: "OTP requestId not found (already verified or purged by 5m TTL)." },
  { code: "409", meaning: "smtpEmail is already registered under a guest key or another account." },
  { code: "429", meaning: "Too many failed OTP tries (5+) or IP rate limit reached (10/min on /send, 20/15m on /verify)." },
  { code: "502", meaning: "SMTP server rejected or timed out while sending OTP email." },
];

export default function ApiDocs({ apiKey, standalone = false }) {
  const [tab, setTab] = useState("sdk");
  const [codeTheme, setCodeTheme] = useState("dark");
  const [copied, setCopied] = useState(false);
  const [activeSection, setActiveSection] = useState("getting-started");

  useEffect(() => {
    const ids = OUTLINE.map((o) => o.id);
    function onScroll() {
      let current = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 120) {
          current = id;
        }
      }
      setActiveSection(current);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const keyPlaceholder = apiKey || "optx_your_api_key";
  const themeStyle = CODE_THEMES[codeTheme];

  const snippets = {
    sdk: `// Install: npm install otpx-sdk (Node.js >= 22)
import OtpX from "otpx-sdk";

const otpx = new OtpX(process.env.OTPX_API_KEY || "${keyPlaceholder}");

// 1. Send a 6-digit OTP email
const { requestId, expiresIn } = await otpx.send("user@example.com");

// 2. Verify the code submitted by the user
const result = await otpx.verify(requestId, "123456");
// -> { success: true, message: "OTP verified successfully", userEmail: "user@example.com" }`,
    node: `// 1. Send OTP from your backend
const sendRes = await fetch("${API_BASE_URL}/api/send", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    apiKey: process.env.OTPX_API_KEY || "${keyPlaceholder}",
    userEmail: "user@example.com"
  })
});
const { requestId, expiresIn } = await sendRes.json();

// 2. Keep requestId in the user's browser tab (sessionStorage)
// sessionStorage.setItem("reqId", requestId);

// 3. Verify OTP from your backend
const verifyRes = await fetch("${API_BASE_URL}/api/verify", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    apiKey: process.env.OTPX_API_KEY || "${keyPlaceholder}",
    requestId,
    otp: "123456"
  })
});
const data = await verifyRes.json();
// -> { success: true, userEmail: "user@example.com" }`,
    express: `// Your Express route after user submits the 6-digit OTP
app.post("/auth/verify-otp", async (req, res) => {
  const { requestId, otp } = req.body;

  const otpXRes = await fetch("${API_BASE_URL}/api/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      apiKey: process.env.OTPX_API_KEY,
      requestId,
      otp
    })
  });

  const data = await otpXRes.json();
  if (!data.success) return res.status(400).json(data);

  // otpX does not touch your auth — issue your own JWT normally
  const token = jwt.sign({ email: data.userEmail }, process.env.JWT_SECRET);
  return res.json({ token, email: data.userEmail });
});`,
    curl: `# 1. Register SMTP
curl -X POST ${API_BASE_URL}/api/registration \\
  -H "Content-Type: application/json" \\
  -d '{"smtpProvider":"gmail","smtpEmail":"app@gmail.com","appPass":"xxxx"}'

# 2. Send OTP
curl -X POST ${API_BASE_URL}/api/send \\
  -H "Content-Type: application/json" \\
  -d '{"apiKey":"${keyPlaceholder}","userEmail":"user@example.com"}'

# 3. Verify OTP
curl -X POST ${API_BASE_URL}/api/verify \\
  -H "Content-Type: application/json" \\
  -d '{"apiKey":"${keyPlaceholder}","requestId":"<requestId>","otp":"123456"}'`,
  };

  async function handleCopy() {
    await navigator.clipboard.writeText(snippets[tab]);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  const content = (
    <section
      id="docs"
      className={
        standalone
          ? "flex flex-col gap-8"
          : "flex flex-col gap-8 border-t border-zinc-800/80 py-10"
      }
    >
      {/* Full-width Page Heading (H1) so content and sidebar align on the same line below */}
      <header className="flex flex-col gap-2 border-b border-zinc-800/80 pb-6">
        <span className="font-mono text-[10.5px] uppercase tracking-widest text-zinc-400">
          Documentation
        </span>
        <h1 className="font-heading text-3xl font-semibold text-stone-100 sm:text-4xl">
          How to Use otpX in 2 Ways
        </h1>
        <p className="max-w-2xl text-[13.5px] leading-relaxed text-zinc-400">
          otpX is a stateless OTP microservice for 6-digit email verification.
          Connect your SMTP credentials once and integrate in two ways &mdash;
          using the official{" "}
          <Link
            to="/sdk"
            className="text-emerald-400 underline underline-offset-2 hover:text-emerald-300"
          >
            otpx-sdk
          </Link>{" "}
          in Node.js or calling two REST API endpoints (
          <code className="text-zinc-300">/api/send</code> &amp;{" "}
          <code className="text-zinc-300">/api/verify</code>) directly from any
          backend &mdash; while keeping full control over your own JWTs,
          sessions, and user database.
        </p>
      </header>

      <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:gap-10">
        {/* Left sticky "On this page" outline aligned with content */}
        <aside className="hidden w-44 shrink-0 flex-col gap-2.5 border-r border-zinc-800/80 pr-5 lg:sticky lg:top-20 lg:flex">
          <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">
            On This Page
          </span>
          <ul className="flex flex-col gap-2 text-[11.5px]">
            {OUTLINE.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className={`block transition-colors ${
                      isActive
                        ? "font-medium text-emerald-400"
                        : "text-zinc-400 hover:text-emerald-400"
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </aside>

        {/* Main documentation flow */}
        <div className="flex min-w-0 flex-1 flex-col gap-8">

        {/* Section Heading (H2): Getting Started */}
        <article
          id="getting-started"
          className="flex scroll-mt-16 flex-col gap-6"
        >
          <div className="flex flex-col gap-2">
            <h2 className="font-heading text-xl font-medium text-stone-100">
              Getting Started
            </h2>
            <p className="text-[13px] leading-relaxed text-zinc-400">
              Every integration follows the same three-part sequence. Your{" "}
              <code className="rounded bg-zinc-900 px-1 py-0.5 text-zinc-200">
                apiKey
              </code>{" "}
              stays strictly on your backend server, while only the temporary{" "}
              <code className="rounded bg-zinc-900 px-1 py-0.5 text-zinc-200">
                requestId
              </code>{" "}
              is passed to the browser between sending and verifying an OTP.
            </p>
          </div>

          {/* Subsection (H3): 1 */}
          <div
            id="step-register"
            className="flex scroll-mt-16 flex-col gap-1.5 border-l border-zinc-800 pl-4"
          >
            <h3 className="font-heading text-sm font-medium text-zinc-100">
              1. Register SMTP & Save Your API Key
            </h3>
            <p className="text-[12.5px] leading-relaxed text-zinc-400">
              Open the Register page (guest mode: 1 key per email), sign in to
              your Dashboard (multi-key management, rotation &amp; usage tracking),
              or send a request to{" "}
              <code className="text-zinc-200">POST /api/registration</code> with
              your provider (<code className="text-zinc-300">gmail</code>,{" "}
              <code className="text-zinc-300">outlook</code>,{" "}
              <code className="text-zinc-300">brevo</code>,{" "}
              <code className="text-zinc-300">yahoo</code>, or{" "}
              <code className="text-zinc-300">zoho</code>), email, and App
              Password. otpX verifies the SMTP login live and issues an{" "}
              <code className="text-zinc-200">optx_...</code> key.
              Store it in your backend <code className="text-zinc-200">.env</code>{" "}
              file as <code className="text-zinc-200">OTPX_API_KEY</code>.
            </p>
          </div>

          {/* Subsection (H3): 2 */}
          <div
            id="step-send"
            className="flex scroll-mt-16 flex-col gap-1.5 border-l border-zinc-800 pl-4"
          >
            <h3 className="font-heading text-sm font-medium text-zinc-100">
              2. Send OTP & Store requestId in sessionStorage
            </h3>
            <p className="text-[12.5px] leading-relaxed text-zinc-400">
              When a user enters their email to log in or sign up, your backend
              calls <code className="text-zinc-200">POST /api/send</code> with{" "}
              <code className="text-zinc-300">{`{ apiKey, userEmail }`}</code>.
              otpX emails a 6-digit code via your SMTP and returns{" "}
              <code className="text-zinc-300">{`{ requestId, expiresIn: 300 }`}</code>.
              Return <code className="text-zinc-200">requestId</code> to your
              frontend and save it per tab with{" "}
              <code className="text-zinc-200">
                sessionStorage.setItem(&quot;reqId&quot;, requestId)
              </code>
              —so even if a user opens two tabs, they never overwrite each other.
            </p>
          </div>

          {/* Subsection (H3): 3 */}
          <div
            id="step-verify"
            className="flex scroll-mt-16 flex-col gap-1.5 border-l border-zinc-800 pl-4"
          >
            <h3 className="font-heading text-sm font-medium text-zinc-100">
              3. Verify the Code & Issue Your Own Auth
            </h3>
            <p className="text-[12.5px] leading-relaxed text-zinc-400">
              When the user submits their 6-digit OTP, your frontend sends{" "}
              <code className="text-zinc-300">{`{ requestId, otp }`}</code> to
              your backend, which forwards{" "}
              <code className="text-zinc-300">{`{ apiKey, requestId, otp }`}</code>{" "}
              to <code className="text-zinc-200">POST /api/verify</code>. On
              success, otpX deletes the OTP document immediately and returns{" "}
              <code className="text-zinc-300">{`{ success: true, userEmail }`}</code>.
              Clear <code className="text-zinc-200">reqId</code> from{" "}
              <code className="text-zinc-200">sessionStorage</code> and sign your
              own JWT or session cookie normally.
            </p>
          </div>
        </article>

        {/* Official SDK (v3) */}
        <div
          id="official-sdk"
          className="flex scroll-mt-16 flex-col gap-4 border-t border-zinc-800/80 pt-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <h2 className="font-heading text-lg font-medium text-stone-100">
                  Official Node.js SDK
                </h2>
                <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2 py-0.5 font-mono text-[10px] text-emerald-400">
                  otpx-sdk · v3
                </span>
              </div>
              <p className="text-[12.5px] leading-relaxed text-zinc-400">
                Use the official{" "}
                <code className="rounded bg-zinc-900 px-1 py-0.5 text-emerald-300">
                  otpx-sdk
                </code>{" "}
                package instead of writing raw fetch boilerplate (Node.js{" "}
                <code className="text-zinc-300">&gt;= 22</code>). otpX&apos;s own
                signup verification is powered directly by this SDK.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3 rounded-lg border border-zinc-800 bg-[#111113] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800/80 pb-3 font-mono text-[11.5px]">
              <span className="text-zinc-300">
                <span className="select-none text-emerald-400">$ </span>
                npm install otpx-sdk
              </span>
              <span className="text-[10.5px] text-zinc-500">
                ESM &middot; TypeScript types included
              </span>
            </div>

            <div className="flex flex-col gap-2 text-[12px] text-zinc-400">
              <div>
                <code className="font-mono text-stone-200">new OtpX(apiKey)</code>{" "}
                &mdash; Creates an authenticated SDK client from your{" "}
                <code className="text-zinc-300">optx_...</code> key.
              </div>
              <div>
                <code className="font-mono text-stone-200">otpx.send(email)</code>{" "}
                &mdash; Dispatches a 6-digit OTP and returns{" "}
                <code className="text-zinc-300">{`{ success, message, requestId, expiresIn }`}</code>.
              </div>
              <div>
                <code className="font-mono text-stone-200">otpx.verify(requestId, otp)</code>{" "}
                &mdash; Verifies the code and returns{" "}
                <code className="text-zinc-300">{`{ success, message, userEmail }`}</code>.
              </div>
            </div>
          </div>
        </div>

        {/* Code Examples: Heading (left) | Theme (middle) | Language (right) */}
        <div
          id="code-examples"
          className="flex scroll-mt-16 flex-col gap-3 border-t border-zinc-800/80 pt-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <h2 className="font-heading text-lg font-medium text-stone-100">
              Copy-Paste Code Example
            </h2>

            {/* Theme toggle placed cleanly between heading and language toggle */}
            <div className="flex items-center gap-1 rounded border border-zinc-800 bg-[#111113] p-0.5">
              <span className="inline-flex items-center gap-1 px-2 text-[10.5px] text-zinc-400">
                <SwatchIcon className="h-3 w-3" />
                <span>Theme</span>
              </span>
              {Object.entries(CODE_THEMES).map(([id, cfg]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setCodeTheme(id)}
                  className={`cursor-pointer rounded px-2 py-1 text-[11px] transition-colors ${
                    codeTheme === id
                      ? "bg-stone-200 font-medium text-zinc-950"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  {cfg.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 rounded border border-zinc-800 bg-[#111113] p-0.5">
              {[
                { id: "sdk", label: "otpx-sdk" },
                { id: "node", label: "Fetch" },
                { id: "express", label: "Express + JWT" },
                { id: "curl", label: "cURL" },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`cursor-pointer rounded px-2.5 py-1 text-[11px] transition-colors ${
                    tab === item.id
                      ? "bg-stone-200 font-medium text-zinc-950"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <FadeUp>
            <div
              className={`overflow-hidden rounded-lg border transition-colors ${themeStyle.container}`}
            >
              <div
                className={`flex items-center justify-between border-b px-3.5 py-2 transition-colors ${themeStyle.header}`}
              >
                <div className="flex items-center gap-1.5 text-[11px]">
                  <CodeBracketIcon className="h-3.5 w-3.5" />
                  <span className="font-mono">{API_BASE_URL}</span>
                </div>
                <motion.button
                  whileTap={{ scale: 0.96 }}
                  type="button"
                  onClick={handleCopy}
                  className={`flex cursor-pointer items-center gap-1 rounded border px-2 py-0.5 text-[11px] transition-colors ${themeStyle.copyBtn}`}
                >
                  {copied ? (
                    <>
                      <CheckIcon className="h-3 w-3 text-emerald-500" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <ClipboardDocumentIcon className="h-3 w-3" />
                      <span>Copy</span>
                    </>
                  )}
                </motion.button>
              </div>
              <div className="p-4">
                <CodeBlock code={snippets[tab]} theme={codeTheme} />
              </div>
            </div>
          </FadeUp>
        </div>

        {/* Reference (H2) */}
        <div
          id="reference"
          className="flex scroll-mt-16 flex-col gap-6 border-t border-zinc-800/80 pt-8"
        >
          <div className="flex flex-col gap-1">
            <h2 className="font-heading text-lg font-medium text-stone-100">
              Reference
            </h2>
            <p className="text-[12.5px] text-zinc-400">
              All endpoints accept and return <code className="text-zinc-300">application/json</code>.
            </p>
          </div>

          <div className="flex flex-col divide-y divide-zinc-800/80">
            {ENDPOINTS.map((ep, idx) => (
              <FadeUp key={ep.path} delay={idx * 0.05}>
                <div className="flex flex-col gap-3 py-5 first:pt-1 last:pb-0">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2 font-mono text-xs">
                      <span className="rounded border border-zinc-700 bg-zinc-900 px-1.5 py-0.5 text-[10px] text-stone-200">
                        {ep.method}
                      </span>
                      <h3 className="font-mono text-sm font-medium text-stone-100">
                        {ep.path}
                      </h3>
                    </div>
                    <span className="text-[12px] text-zinc-400">{ep.desc}</span>
                  </div>

                  <div className="flex flex-col gap-3 md:flex-row">
                    <div
                      className={`flex-1 rounded border p-3 transition-colors ${themeStyle.container}`}
                    >
                      <div className="mb-1 font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                        Request Body
                      </div>
                      <CodeBlock
                        code={ep.req}
                        theme={codeTheme}
                        className="text-[11px] leading-relaxed"
                      />
                    </div>
                    <div
                      className={`flex-1 rounded border p-3 transition-colors ${themeStyle.container}`}
                    >
                      <div className="mb-1 font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                        Success Response
                      </div>
                      <CodeBlock
                        code={ep.res}
                        theme={codeTheme}
                        className="text-[11px] leading-relaxed"
                      />
                    </div>
                  </div>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>

        {/* Status Codes (H2) */}
        <FadeUp>
          <div
            id="status-codes"
            className="flex scroll-mt-16 flex-col gap-3 border-t border-zinc-800/80 pt-8"
          >
            <h2 className="font-heading text-lg font-medium text-stone-100">
              HTTP Status Codes
            </h2>
            <div className="flex flex-col divide-y divide-zinc-800/80 border-y border-zinc-800/80">
              {STATUS_CODES.map((row) => (
                <div
                  key={row.code}
                  className="flex flex-col gap-1 py-2.5 text-[12px] sm:flex-row sm:items-center sm:gap-6"
                >
                  <code className="w-24 shrink-0 font-mono text-stone-200">
                    {row.code}
                  </code>
                  <span className="text-zinc-400">{row.meaning}</span>
                </div>
              ))}
            </div>
          </div>
        </FadeUp>
      </div>
      </div>
    </section>
  );

  return standalone ? <PageWrapper>{content}</PageWrapper> : content;
}

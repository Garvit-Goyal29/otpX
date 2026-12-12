import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  CheckCircleIcon,
  ClipboardDocumentIcon,
  CheckIcon,
  EyeIcon,
  EyeSlashIcon,
  ExclamationCircleIcon,
  InformationCircleIcon,
} from "@heroicons/react/24/outline";
import { API_BASE_URL } from "../config/api";

const PROVIDERS = [
  {
    id: "gmail",
    label: "Gmail",
    port: "587",
    activeBox: "border-[#EA4335] bg-[#EA4335]",
    activeTextClass: "text-white font-semibold",
  },
  {
    id: "outlook",
    label: "Outlook",
    port: "587",
    activeBox: "border-[#0078D4] bg-[#0078D4]",
    activeTextClass: "text-white font-semibold",
  },
  {
    id: "brevo",
    label: "Brevo",
    port: "587",
    activeBox: "border-[#0B996E] bg-[#0B996E]",
    activeTextClass: "text-white font-semibold",
  },
  {
    id: "yahoo",
    label: "Yahoo!",
    port: "465",
    activeBox: "border-[#6001D2] bg-[#6001D2]",
    activeTextClass: "text-white font-semibold",
  },
  {
    id: "zoho",
    label: "Zoho",
    port: "465",
    activeBox: "border-[#E42527] bg-[#E42527]",
    activeTextClass: "text-white font-semibold",
  },
];

export default function RegistrationCard({ onRegistered }) {
  const [smtpProvider, setSmtpProvider] = useState("gmail");
  const [smtpEmail, setSmtpEmail] = useState("");
  const [appPass, setAppPass] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [alreadyRegisteredGuest, setAlreadyRegisteredGuest] = useState(false);
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setAlreadyRegisteredGuest(false);

    if (!smtpEmail.trim() || !appPass.trim()) {
      setError("SMTP email and SMTP app password are required.");
      return;
    }
    if (!acceptedTerms) {
      setError("Please accept the Terms & Conditions and Privacy Notice.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/registration`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          smtpProvider,
          smtpEmail: smtpEmail.trim(),
          appPass,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success || !data.apiKey) {
        if (res.status === 409) setAlreadyRegisteredGuest(true);
        setError(data.message || "Registration failed. Check your SMTP details.");
        return;
      }

      setResult(data);
      onRegistered?.(data.apiKey);
    } catch {
      setError("Unable to reach the otpX API server. Check VITE_API_URL or backend status.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCopyKey() {
    if (!result?.apiKey) return;
    await navigator.clipboard.writeText(result.apiKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  function handleReset() {
    setResult(null);
    setSmtpEmail("");
    setAppPass("");
    setError("");
  }

  if (result) {
    return (
      <div className="rounded-lg border border-zinc-800 bg-[#111113] p-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-emerald-400">
            <CheckCircleIcon className="h-4 w-4 shrink-0" />
            <span className="text-xs font-medium">SMTP Verified & Registered</span>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="cursor-pointer text-[11px] text-zinc-400 underline-offset-2 hover:text-zinc-200 hover:underline"
          >
            Register another email
          </button>
        </div>

        <p className="mt-2 text-xs text-zinc-400">
          Copy your API key now and store it in your backend environment variables.
          Keys are shown once at creation—log into the Dashboard anytime if you need
          multiple keys, rotation, or recovery.
        </p>

        <div className="mt-3 rounded border border-zinc-800 bg-[#0b0b0c] p-2.5">
          <div className="mb-1 flex items-center justify-between text-[10px] uppercase tracking-wider text-zinc-500">
            <span>API Key</span>
            <span>ID: {result.senderId}</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <code className="overflow-x-auto font-mono text-xs text-stone-200">
              {result.apiKey}
            </code>
            <button
              type="button"
              onClick={handleCopyKey}
              className="flex shrink-0 cursor-pointer items-center gap-1 rounded border border-zinc-700 bg-zinc-900 px-2 py-1 text-[11px] text-zinc-200 transition-colors hover:bg-zinc-800"
            >
              {copied ? (
                <>
                  <CheckIcon className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <ClipboardDocumentIcon className="h-3.5 w-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-zinc-800/80 pt-3">
          <span className="text-[11px] text-zinc-500">
            Ready to test in the playground.
          </span>
          <Link
            to="/playground"
            className="rounded bg-stone-200 px-2.5 py-1 text-[11px] font-medium text-zinc-950 transition-opacity hover:opacity-90"
          >
            Test Live OTP
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-lg border border-zinc-800 bg-[#111113] p-5"
    >
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-medium text-zinc-100">
            Register SMTP & Get API Key
          </h2>
          <p className="text-[11px] text-zinc-500">
            One API key per email. Credentials are verified live via SMTP.
          </p>
        </div>
      </div>

      <div className="space-y-3.5">
        <div>
          <label className="mb-1.5 block text-[11px] font-medium text-zinc-400">
            SMTP Provider
          </label>
          <div className="flex flex-wrap gap-1.5">
            {PROVIDERS.map((p) => {
              const active = smtpProvider === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSmtpProvider(p.id)}
                  style={active ? p.activeBoxStyle : undefined}
                  className={`flex flex-1 min-w-[64px] cursor-pointer items-center justify-center rounded border px-2 py-1.5 text-[11px] transition-all ${active
                      ? p.activeBox
                      : "border-zinc-800 bg-[#0b0b0c] text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
                    }`}
                >
                  <span className={active ? p.activeTextClass : ""}>
                    {p.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label
            htmlFor="smtpEmail"
            className="mb-1 block text-[11px] font-medium text-zinc-400"
          >
            SMTP Email
          </label>
          <input
            id="smtpEmail"
            type="email"
            required
            value={smtpEmail}
            onChange={(e) => setSmtpEmail(e.target.value)}
            placeholder="you@gmail.com"
            className="w-full rounded border border-zinc-800 bg-[#0b0b0c] px-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-600 outline-none transition-colors focus:border-zinc-500"
          />
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between">
            <label
              htmlFor="appPass"
              className="text-[11px] font-medium text-zinc-400"
            >
              SMTP App Password
            </label>
            <button
              type="button"
              onClick={() => setShowHelp((v) => !v)}
              className="flex cursor-pointer items-center gap-1 text-[11px] text-zinc-500 hover:text-zinc-300"
            >
              <InformationCircleIcon className="h-3.5 w-3.5" />
              <span>How to get one?</span>
            </button>
          </div>
          <div className="relative">
            <input
              id="appPass"
              type={showPass ? "text" : "password"}
              required
              value={appPass}
              onChange={(e) => setAppPass(e.target.value)}
              placeholder="16-character app password"
              className="w-full rounded border border-zinc-800 bg-[#0b0b0c] py-1.5 pr-9 pl-3 font-mono text-xs text-zinc-100 placeholder-zinc-600 outline-none transition-colors focus:border-zinc-500"
            />
            <button
              type="button"
              onClick={() => setShowPass((v) => !v)}
              className="absolute inset-y-0 right-2 flex cursor-pointer items-center text-zinc-500 hover:text-zinc-300"
              aria-label={showPass ? "Hide password" : "Show password"}
            >
              {showPass ? (
                <EyeSlashIcon className="h-3.5 w-3.5" />
              ) : (
                <EyeIcon className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
          {showHelp && (
            <p className="mt-1.5 rounded border border-zinc-800/80 bg-[#0b0b0c] p-2 text-[11px] leading-relaxed text-zinc-400">
              For Gmail/Outlook/Yahoo/Zoho, enable 2-Step Verification and create
              an <strong>App Password</strong> instead of using your regular
              login password. For Brevo, use your Brevo SMTP key.
            </p>
          )}
        </div>

        <label className="flex cursor-pointer items-start gap-2 pt-0.5 text-[11px] leading-relaxed text-zinc-400">
          <input
            type="checkbox"
            checked={acceptedTerms}
            onChange={(e) => setAcceptedTerms(e.target.checked)}
            className="mt-0.5 h-3.5 w-3.5 rounded border-zinc-700 bg-[#0b0b0c] accent-stone-200"
          />
          <span>
            I agree to the{" "}
            <Link to="/terms" className="text-zinc-200 underline underline-offset-2">
              Terms & Conditions
            </Link>{" "}
            and{" "}
            <Link
              to="/privacy"
              className="text-zinc-200 underline underline-offset-2"
            >
              Privacy Notice
            </Link>
            , and understand my SMTP provider may rate-limit or restrict my
            account on high email volume.
          </span>
        </label>

        {error && (
          <div className="flex items-start gap-2 rounded border border-red-900/60 bg-red-950/30 px-2.5 py-2 text-[11px] text-red-300">
            <ExclamationCircleIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <div className="flex flex-col gap-1">
              <span>{error}</span>
              {alreadyRegisteredGuest && (
                <div className="flex items-center gap-2 pt-0.5">
                  <Link
                    to="/login"
                    className="font-medium text-emerald-400 underline underline-offset-2 hover:text-emerald-300"
                  >
                    Log in to claim in Dashboard &rarr;
                  </Link>
                  <span className="text-zinc-600">/</span>
                  <Link
                    to="/signup"
                    className="text-zinc-200 underline underline-offset-2 hover:text-emerald-400"
                  >
                    Sign up
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}

        <motion.button
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.99 }}
          type="submit"
          disabled={loading}
          className="w-full cursor-pointer rounded bg-gradient-to-b from-stone-100 to-stone-300 px-3 py-2 text-xs font-medium text-zinc-950 transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Verifying SMTP..." : "Verify SMTP & Generate Key"}
        </motion.button>
      </div>
    </form>
  );
}

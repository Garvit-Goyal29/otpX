import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  CheckCircleIcon,
  EnvelopeIcon,
  ExclamationCircleIcon,
  EyeIcon,
  EyeSlashIcon,
  LockClosedIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import AuthBackground from "../components/AuthBackground";
import { PageWrapper } from "../components/MotionPrimitives";
import { API_BASE_URL } from "../config/api";

const INPUT_CLASS =
  "w-full rounded-md border border-zinc-800/90 bg-[#0b0b0c]/85 px-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-500 outline-none transition-colors focus:border-emerald-400/60";

export default function SignupPage({ onAuthSuccess }) {
  const navigate = useNavigate();
  const redirectTimerRef = useRef(null);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [statusNotice, setStatusNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const passwordLongEnough = password.length >= 8;

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) window.clearTimeout(redirectTimerRef.current);
    };
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setStatusNotice("");

    if (!firstName.trim()) {
      setError("Enter your first name.");
      return;
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Enter a valid developer email address.");
      return;
    }

    if (!passwordLongEnough) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: trimmedEmail,
          password,
        }),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success || !data?.token) {
        setError(data?.message || `Signup failed (HTTP ${res.status}).`);
        return;
      }

      window.sessionStorage.removeItem("otpx_token");
      window.sessionStorage.removeItem("otpx_user");
      window.localStorage.setItem("otpx_token", data.token);
      window.localStorage.setItem("otpx_user", JSON.stringify(data.user));

      onAuthSuccess?.(data.user);
      setStatusNotice(`Account created for ${data.user.email}. Opening dashboard...`);
      redirectTimerRef.current = window.setTimeout(() => {
        navigate("/dashboard");
      }, 500);
    } catch {
      setError("Unable to reach the otpX API server. Check VITE_API_URL or backend status.");
    } finally {
      setSubmitting(false);
    }
  }

  function handleSocialClick(provider) {
    setError("");
    setStatusNotice(
      `${provider} OAuth UI ready. Provider authentication will be wired in the v2 backend.`
    );
  }

  return (
    <PageWrapper className="relative flex flex-1 items-center justify-center py-3">
      <AuthBackground />

      <div className="relative z-10 flex min-h-[455px] w-full max-w-[368px] flex-col justify-between gap-3 rounded-xl border border-zinc-800/90 bg-[#111113]/82 p-5 shadow-[0_24px_70px_rgba(0,0,0,0.7)] backdrop-blur-xl">
        {/* Top switch + heading */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center rounded-full border border-zinc-800 bg-[#0b0b0c]/90 p-0.5">
              <Link
                to="/signup"
                className="rounded-full border border-zinc-700/80 bg-[#1b1b1f] px-3.5 py-1 text-[11.5px] font-medium text-stone-100"
              >
                Sign up
              </Link>
              <Link
                to="/login"
                className="rounded-full px-3.5 py-1 text-[11.5px] font-medium text-zinc-400 transition-colors hover:text-zinc-200"
              >
                Log in
              </Link>
            </div>

            <Link
              to="/"
              aria-label="Close and return home"
              className="flex h-7 w-7 items-center justify-center rounded-full border border-zinc-800/90 bg-[#0b0b0c]/80 text-zinc-400 transition-colors hover:border-zinc-700 hover:text-stone-100"
            >
              <XMarkIcon className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="flex flex-col gap-0.5">
            <h1 className="font-heading text-lg font-semibold text-stone-100">
              Create an account
            </h1>
            <p className="text-[11.5px] text-zinc-400">
              Manage multiple API keys and many more with optx.
            </p>
          </div>
        </div>

        {/* Form + feedback */}
        <div className="flex flex-1 flex-col justify-center gap-2.5">
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-2.5">
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <div className="flex flex-1 flex-col gap-1">
                <label
                  htmlFor="signup-first-name"
                  className="text-[11px] font-medium text-zinc-400"
                >
                  First name
                </label>
                <input
                  id="signup-first-name"
                  type="text"
                  autoComplete="given-name"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Garvit"
                  className={INPUT_CLASS}
                />
              </div>

              <div className="flex flex-1 flex-col gap-1">
                <label
                  htmlFor="signup-last-name"
                  className="text-[11px] font-medium text-zinc-400"
                >
                  Last name
                </label>
                <input
                  id="signup-last-name"
                  type="text"
                  autoComplete="family-name"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Goyal"
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="signup-email"
                className="text-[11px] font-medium text-zinc-400"
              >
                Email
              </label>
              <div className="relative flex items-center">
                <EnvelopeIcon className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-zinc-500" />
                <input
                  id="signup-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  className={`${INPUT_CLASS} pl-8.5`}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="signup-password"
                className="text-[11px] font-medium text-zinc-400"
              >
                Password
              </label>
              <div className="relative flex items-center">
                <LockClosedIcon className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-zinc-500" />
                <input
                  id="signup-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={`${INPUT_CLASS} pr-9 pl-8.5`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2.5 flex cursor-pointer items-center text-zinc-500 transition-colors hover:text-zinc-200"
                >
                  {showPassword ? (
                    <EyeSlashIcon className="h-3.5 w-3.5" />
                  ) : (
                    <EyeIcon className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>

              <div className="flex items-center gap-1.5 pt-0.5 font-mono text-[10.5px] text-zinc-500">
                <span
                  className={`h-1.5 w-1.5 rounded-full transition-colors ${passwordLongEnough ? "bg-emerald-400" : "bg-zinc-700"
                    }`}
                />
                <span className={passwordLongEnough ? "text-emerald-400" : ""}>
                  Minimum 8 characters
                </span>
              </div>
            </div>

            <motion.button
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.99 }}
              type="submit"
              disabled={submitting}
              className="mt-0.5 w-full cursor-pointer rounded-md bg-white px-3 py-1.5 text-xs font-medium text-zinc-950 transition-all hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Creating account..." : "Create an account"}
            </motion.button>
          </form>

          {error && (
            <div className="flex items-start gap-2 rounded-md border border-red-900/60 bg-red-950/30 px-2.5 py-2 text-[11px] text-red-300">
              <ExclamationCircleIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {statusNotice && (
            <div className="flex items-start gap-2 rounded-md border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-2 text-[11px] leading-relaxed text-emerald-200">
              <CheckCircleIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
              <div className="flex flex-col gap-1">
                <span>{statusNotice}</span>
                <Link
                  to="/register"
                  className="w-fit font-medium text-emerald-400 underline underline-offset-2 hover:text-emerald-300"
                >
                  Open v1 SMTP Registration &rarr;
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* OAuth + legal */}
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center gap-3">
            <span className="h-px flex-1 bg-zinc-800/90" />
            <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
              or continue with
            </span>
            <span className="h-px flex-1 bg-zinc-800/90" />
          </div>

          <div className="flex gap-2.5">
            <motion.button
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={() => handleSocialClick("Google")}
              className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-md border border-zinc-800 bg-[#0b0b0c]/85 px-3 py-1.5 text-xs text-zinc-200 transition-colors hover:border-emerald-400/40 hover:text-stone-100"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#EA4335"
                  d="M12 10.2v3.9h5.5c-.24 1.25-.96 2.31-2.04 3.02l3.3 2.56c1.93-1.78 3.04-4.4 3.04-7.5 0-.72-.06-1.41-.19-2.08H12Z"
                />
                <path
                  fill="#34A853"
                  d="M12 22c2.75 0 5.06-.91 6.75-2.47l-3.3-2.56c-.91.61-2.08.98-3.45.98-2.65 0-4.9-1.79-5.7-4.2H2.89v2.64A10 10 0 0 0 12 22Z"
                />
                <path
                  fill="#FBBC05"
                  d="M6.3 13.75A5.98 5.98 0 0 1 6 12c0-.61.11-1.2.3-1.75V7.61H2.89A10 10 0 0 0 2 12c0 1.61.39 3.14.89 4.39l3.41-2.64Z"
                />
                <path
                  fill="#4285F4"
                  d="M12 6.05c1.5 0 2.84.52 3.9 1.53l2.92-2.92C17.05 3.02 14.74 2 12 2a10 10 0 0 0-9.11 5.61l3.41 2.64c.8-2.41 3.05-4.2 5.7-4.2Z"
                />
              </svg>
              <span>Google</span>
            </motion.button>

            <motion.button
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={() => handleSocialClick("GitHub")}
              className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-md border border-zinc-800 bg-[#0b0b0c]/85 px-3 py-1.5 text-xs text-zinc-200 transition-colors hover:border-emerald-400/40 hover:text-stone-100"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
              </svg>
              <span>GitHub</span>
            </motion.button>
          </div>

          <p className="text-center text-[11px] text-zinc-500">
            By continuing, you agree to our{" "}
            <Link
              to="/terms"
              className="text-zinc-300 underline underline-offset-2 transition-colors hover:text-emerald-400"
            >
              Terms
            </Link>{" "}
            &amp;{" "}
            <Link
              to="/privacy"
              className="text-zinc-300 underline underline-offset-2 transition-colors hover:text-emerald-400"
            >
              Privacy Notice
            </Link>
            .
          </p>
        </div>
      </div>
    </PageWrapper>
  );
}

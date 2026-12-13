import { useState } from "react";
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
import { postAuth, saveAuthSession } from "../utils/auth";

const INPUT_CLASS =
  "w-full rounded-md border border-zinc-800/90 bg-[#0b0b0c]/85 px-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-500 outline-none transition-colors focus:border-emerald-400/60";

export default function LoginPage({ onAuthSuccess }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setNotice("");

    const cleanEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError("Enter a valid developer email address.");
      return;
    }
    if (!password) {
      setError("Enter your password.");
      return;
    }

    setSubmitting(true);
    try {
      const { ok, status, data } = await postAuth("/api/auth/login", {
        email: cleanEmail,
        password,
        rememberMe,
      });

      if (!ok || !data?.success || !data?.token) {
        setError(data?.message || `Login failed (HTTP ${status}).`);
        return;
      }

      saveAuthSession(data.token, data.user, rememberMe);
      onAuthSuccess?.(data.user);
      setNotice(`Signed in as ${data.user.email}. Opening dashboard...`);
      window.setTimeout(() => navigate("/dashboard"), 400);
    } catch {
      setError("Unable to reach the otpX API server. Check VITE_API_URL or backend status.");
    } finally {
      setSubmitting(false);
    }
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
                className="rounded-full px-3.5 py-1 text-[11.5px] font-medium text-zinc-400 transition-colors hover:text-zinc-200"
              >
                Sign up
              </Link>
              <Link
                to="/login"
                className="rounded-full border border-zinc-700/80 bg-[#1b1b1f] px-3.5 py-1 text-[11.5px] font-medium text-stone-100"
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
              Welcome back
            </h1>
            <p className="text-[11.5px] text-zinc-400">
              Sign in to access your otpX developer workspace.
            </p>
          </div>
        </div>

        {/* Form + feedback */}
        <div className="flex flex-1 flex-col justify-center gap-2.5">
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-2.5">
            <div className="flex flex-col gap-1">
              <label htmlFor="login-email" className="text-[11px] font-medium text-zinc-400">
                Email
              </label>
              <div className="relative flex items-center">
                <EnvelopeIcon className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-zinc-500" />
                <input
                  id="login-email"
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
              <div className="flex items-center justify-between">
                <label htmlFor="login-password" className="text-[11px] font-medium text-zinc-400">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setError("");
                    setNotice("Password recovery is coming in an upcoming release.");
                  }}
                  className="cursor-pointer text-[11px] text-zinc-400 transition-colors hover:text-emerald-400"
                >
                  Forgot password?
                </button>
              </div>

              <div className="relative flex items-center">
                <LockClosedIcon className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-zinc-500" />
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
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
            </div>

            <label className="flex cursor-pointer items-center gap-2 pt-0.5 text-[11px] text-zinc-400">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-zinc-700 bg-[#0b0b0c] accent-emerald-400"
              />
              <span>Keep me signed in on this device</span>
            </label>

            <motion.button
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.99 }}
              type="submit"
              disabled={submitting}
              className="mt-0.5 w-full cursor-pointer rounded-md bg-white px-3 py-1.5 text-xs font-medium text-zinc-950 transition-all hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Signing in..." : "Log in"}
            </motion.button>
          </form>

          {error && (
            <div className="flex items-start gap-2 rounded-md border border-red-900/60 bg-red-950/30 px-2.5 py-2 text-[11px] text-red-300">
              <ExclamationCircleIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {notice && (
            <div className="flex items-start gap-2 rounded-md border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-2 text-[11px] leading-relaxed text-emerald-200">
              <CheckCircleIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
              <span>{notice}</span>
            </div>
          )}
        </div>

        {/* Footer links */}
        <div className="flex flex-col gap-2 border-t border-zinc-800/80 pt-3 text-center text-[11px] text-zinc-500">
          <p>
            New to otpX?{" "}
            <Link to="/signup" className="text-emerald-400 hover:text-emerald-300">
              Create an account
            </Link>
          </p>
          <p>
            By continuing, you agree to our{" "}
            <Link to="/terms" className="text-zinc-300 underline underline-offset-2 hover:text-emerald-400">
              Terms
            </Link>{" "}
            &amp;{" "}
            <Link to="/privacy" className="text-zinc-300 underline underline-offset-2 hover:text-emerald-400">
              Privacy Notice
            </Link>
            .
          </p>
        </div>
      </div>
    </PageWrapper>
  );
}

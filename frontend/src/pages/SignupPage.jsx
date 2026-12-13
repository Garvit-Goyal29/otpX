import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeftIcon,
  CheckCircleIcon,
  EnvelopeIcon,
  ExclamationCircleIcon,
  EyeIcon,
  EyeSlashIcon,
  LockClosedIcon,
  ShieldCheckIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import AuthBackground from "../components/AuthBackground";
import { PageWrapper } from "../components/MotionPrimitives";
import { postAuth, saveAuthSession } from "../utils/auth";

const INPUT_CLASS =
  "w-full rounded-md border border-zinc-800/90 bg-[#0b0b0c]/85 px-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-500 outline-none transition-colors focus:border-emerald-400/60";

export default function SignupPage({ onAuthSuccess }) {
  const navigate = useNavigate();

  // Step 1: Account fields
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Step 2: OTP verification via otpx-sdk
  const [otpStep, setOtpStep] = useState(null); // { email, requestId }
  const [otp, setOtp] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(0);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [secondsLeft]);

  function finishSignup(data) {
    saveAuthSession(data.token, data.user, true);
    onAuthSuccess?.(data.user);
    setNotice(`Email verified for ${data.user.email}. Opening dashboard...`);
    window.setTimeout(() => navigate("/dashboard"), 400);
  }

  async function handleSignup(e) {
    e.preventDefault();
    setError("");
    setNotice("");

    const cleanEmail = email.trim();
    if (!firstName.trim()) return setError("Enter your first name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return setError("Enter a valid developer email address.");
    }
    if (password.length < 8) {
      return setError("Password must be at least 8 characters.");
    }

    setBusy(true);
    try {
      const { ok, status, data } = await postAuth("/api/auth/signup", {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: cleanEmail,
        password,
      });

      if (!ok || !data?.requiresVerification || !data?.requestId) {
        setError(data?.message || `Signup failed (HTTP ${status}).`);
        return;
      }

      setOtp("");
      setOtpStep({ email: data.email || cleanEmail, requestId: data.requestId });
      setSecondsLeft(data.expiresIn || 300);
    } catch {
      setError("Unable to reach the otpX API server. Check VITE_API_URL or backend status.");
    } finally {
      setBusy(false);
    }
  }

  async function handleVerifyOtp(e) {
    e.preventDefault();
    setError("");
    setNotice("");

    if (!/^\d{6}$/.test(otp.trim())) {
      return setError("Enter the 6-digit verification code sent to your email.");
    }

    setBusy(true);
    try {
      const { ok, status, data } = await postAuth("/api/auth/verify-otp", {
        email: otpStep.email,
        requestId: otpStep.requestId,
        otp: otp.trim(),
      });

      if (!ok || !data?.success || !data?.token) {
        setError(data?.message || `Verification failed (HTTP ${status}).`);
        return;
      }

      finishSignup(data);
    } catch {
      setError("Unable to reach the otpX API server.");
    } finally {
      setBusy(false);
    }
  }

  async function handleResendOtp() {
    setError("");
    setNotice("");
    setBusy(true);
    try {
      const { ok, data } = await postAuth("/api/auth/resend-otp", {
        email: otpStep.email,
      });

      if (!ok || !data?.success || !data?.requestId) {
        setError(data?.message || "Failed to resend verification code.");
        return;
      }

      setOtp("");
      setOtpStep((prev) => (prev ? { ...prev, requestId: data.requestId } : prev));
      setSecondsLeft(data.expiresIn || 300);
      setNotice("New 6-digit code sent via otpx-sdk.");
    } catch {
      setError("Unable to reach the otpX API server.");
    } finally {
      setBusy(false);
    }
  }

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");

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
              {otpStep ? "Verify your email" : "Create an account"}
            </h1>
            <p className="text-[11.5px] text-zinc-400">
              {otpStep
                ? "Protected by our own otpx-sdk verification."
                : "Manage multiple API keys and many more with otpX."}
            </p>
          </div>
        </div>

        {/* Form + OTP step */}
        <div className="flex flex-1 flex-col justify-center gap-2.5">
          {otpStep ? (
            <>
              <div className="flex items-center justify-between gap-2 rounded-md border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-1.5 text-[11px] text-emerald-200">
                <div className="flex items-center gap-1.5">
                  <ShieldCheckIcon className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>
                    Verified by <code className="font-mono text-emerald-300">otpx-sdk</code>
                  </span>
                </div>
                <span className="font-mono text-[10.5px] text-emerald-300">
                  {secondsLeft > 0 ? `${mm}:${ss}` : "Expired"}
                </span>
              </div>

              <p className="text-[11.5px] text-zinc-400">
                Enter the 6-digit code sent to{" "}
                <span className="font-mono text-zinc-200">{otpStep.email}</span>.
              </p>

              <form onSubmit={handleVerifyOtp} noValidate className="flex flex-col gap-2.5">
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  placeholder="000000"
                  className={`${INPUT_CLASS} py-2 text-center font-mono text-sm tracking-[0.35em]`}
                />

                <motion.button
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.99 }}
                  type="submit"
                  disabled={busy}
                  className="w-full cursor-pointer rounded-md bg-white px-3 py-1.5 text-xs font-medium text-zinc-950 transition-all hover:bg-emerald-400 disabled:opacity-60"
                >
                  {busy ? "Verifying..." : "Verify & Continue"}
                </motion.button>
              </form>

              <div className="flex items-center justify-between text-[11px] text-zinc-400">
                <button
                  type="button"
                  onClick={() => {
                    setOtpStep(null);
                    setError("");
                    setNotice("");
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 hover:text-zinc-200"
                >
                  <ArrowLeftIcon className="h-3 w-3" />
                  <span>Back</span>
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleResendOtp}
                  className="cursor-pointer text-emerald-400 hover:text-emerald-300 disabled:opacity-60"
                >
                  Resend code
                </button>
              </div>
            </>
          ) : (
            <form onSubmit={handleSignup} noValidate className="flex flex-col gap-2.5">
              <div className="flex flex-col gap-2.5 sm:flex-row">
                <div className="flex flex-1 flex-col gap-1">
                  <label htmlFor="signup-first" className="text-[11px] font-medium text-zinc-400">
                    First name
                  </label>
                  <input
                    id="signup-first"
                    type="text"
                    autoComplete="given-name"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Garvit"
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="flex flex-1 flex-col gap-1">
                  <label htmlFor="signup-last" className="text-[11px] font-medium text-zinc-400">
                    Last name
                  </label>
                  <input
                    id="signup-last"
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
                <label htmlFor="signup-email" className="text-[11px] font-medium text-zinc-400">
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
                <label htmlFor="signup-password" className="text-[11px] font-medium text-zinc-400">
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
                    className="absolute right-2.5 flex cursor-pointer items-center text-zinc-500 hover:text-zinc-200"
                  >
                    {showPassword ? <EyeSlashIcon className="h-3.5 w-3.5" /> : <EyeIcon className="h-3.5 w-3.5" />}
                  </button>
                </div>
                <div className="flex items-center gap-1.5 pt-0.5 font-mono text-[10.5px] text-zinc-500">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${password.length >= 8 ? "bg-emerald-400" : "bg-zinc-700"}`}
                  />
                  <span className={password.length >= 8 ? "text-emerald-400" : ""}>
                    Minimum 8 characters
                  </span>
                </div>
              </div>

              <motion.button
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.99 }}
                type="submit"
                disabled={busy}
                className="mt-0.5 w-full cursor-pointer rounded-md bg-white px-3 py-1.5 text-xs font-medium text-zinc-950 transition-all hover:bg-emerald-400 disabled:opacity-60"
              >
                {busy ? "Sending code..." : "Create an account"}
              </motion.button>
            </form>
          )}

          {error && (
            <div className="flex items-start gap-2 rounded-md border border-red-900/60 bg-red-950/30 px-2.5 py-2 text-[11px] text-red-300">
              <ExclamationCircleIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {notice && (
            <div className="flex items-start gap-2 rounded-md border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-2 text-[11px] text-emerald-200">
              <CheckCircleIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
              <span>{notice}</span>
            </div>
          )}
        </div>

        {/* Footer links */}
        <div className="flex flex-col gap-2 border-t border-zinc-800/80 pt-3 text-center text-[11px] text-zinc-500">
          <p>
            Already have an account?{" "}
            <Link to="/login" className="text-emerald-400 hover:text-emerald-300">
              Log in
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

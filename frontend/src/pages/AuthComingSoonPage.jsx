import { Link } from "react-router-dom";
import { KeyIcon, ArrowRightIcon } from "@heroicons/react/24/outline";
import { PageWrapper } from "../components/MotionPrimitives";

export default function AuthComingSoonPage({ mode }) {
  const isSignup = mode === "signup";

  return (
    <PageWrapper className="flex min-h-[calc(100vh-5.5rem)] items-center justify-center py-12">
      <div className="flex w-full max-w-md flex-col gap-4 rounded-lg border border-zinc-800 bg-[#111113] p-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded border border-zinc-800 bg-[#0b0b0c] text-stone-200">
            <KeyIcon className="h-4 w-4" />
          </div>
          <div>
            <h1 className="text-sm font-medium text-zinc-100">
              {isSignup ? "Developer Sign Up" : "Developer Log In"}
            </h1>
            <p className="text-[11px] text-zinc-500">Planned for v2</p>
          </div>
        </div>

        <p className="text-[13px] leading-relaxed text-zinc-400">
          Developer authentication, creating multiple API keys across different
          emails, and deleting or rotating existing keys are coming in the next
          release.
        </p>

        <p className="text-[13px] leading-relaxed text-zinc-400">
          In v1, you don&apos;t need an account—you can verify your SMTP and
          generate one API key per email right away.
        </p>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <Link
            to="/register"
            className="inline-flex items-center gap-1.5 rounded bg-gradient-to-b from-stone-100 to-stone-300 px-3 py-1.5 text-xs font-medium text-zinc-950 transition-opacity hover:opacity-90"
          >
            <span>Register SMTP Key</span>
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>
          <Link
            to="/"
            className="rounded border border-zinc-800 px-3 py-1.5 text-xs text-zinc-400 transition-colors hover:border-zinc-700 hover:text-zinc-200"
          >
            Back Home
          </Link>
        </div>
      </div>
    </PageWrapper>
  );
}

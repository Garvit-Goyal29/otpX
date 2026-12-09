import { Link } from "react-router-dom";
import { LockClosedIcon } from "@heroicons/react/24/outline";
import { PageWrapper } from "../components/MotionPrimitives";

export default function PrivacyPage() {
  return (
    <PageWrapper className="flex flex-col gap-7 py-10">
      <div className="flex flex-col gap-1.5">
        <span className="font-mono text-[10.5px] uppercase tracking-widest text-zinc-500">
          Legal
        </span>
        <div className="flex items-center gap-2.5">
          <LockClosedIcon className="h-5 w-5 text-zinc-400" />
          <h1 className="font-heading text-3xl text-stone-100">
            Privacy & Data Notice
          </h1>
        </div>
        <p className="text-[13px] text-zinc-400">
          Transparent overview of how otpX v1 stores and cleans up data.
        </p>
      </div>

      <div className="flex flex-col gap-5 rounded-lg border border-zinc-800 bg-[#111113] p-6 text-[13px] leading-relaxed text-zinc-400">
        <div>
          <h2 className="text-sm font-medium text-zinc-100">
            1. Developer Credentials Stored in v1
          </h2>
          <p className="mt-1.5">
            To connect to your SMTP server and send OTP emails on your behalf,
            otpX v1 stores your registered <code className="text-zinc-300">devEmail</code>,
            SMTP provider/host/port, <code className="text-zinc-300">appPass</code>,
            and generated <code className="text-zinc-300">apiKey</code> directly
            in our MongoDB database. Because v1 does not yet encrypt SMTP
            passwords at rest, we strongly recommend registering with a dedicated
            project email and App Password rather than your primary personal
            mailbox.
          </p>
        </div>

        <div className="border-t border-zinc-800/80 pt-4">
          <h2 className="text-sm font-medium text-zinc-100">
            2. Temporary OTP Storage & Auto-Deletion
          </h2>
          <p className="mt-1.5">
            When <code className="text-zinc-300">/api/send</code> is called, otpX
            stores the recipient <code className="text-zinc-300">userEmail</code>,
            generated 6-digit OTP, <code className="text-zinc-300">requestId</code>,
            and expiry timestamp. As soon as{" "}
            <code className="text-zinc-300">/api/verify</code> succeeds, that
            OTP document is deleted immediately. Unverified OTP documents are
            automatically purged by MongoDB TTL after 5 minutes.
          </p>
        </div>

        <div className="border-t border-zinc-800/80 pt-4">
          <h2 className="text-sm font-medium text-zinc-100">
            3. Planned Security Improvements
          </h2>
          <p className="mt-1.5">
            Upcoming releases will add encryption-at-rest for SMTP App
            Passwords, one-way hashing for API keys, developer login/signup
            accounts, and self-service key deletion.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 text-xs">
        <Link
          to="/terms"
          className="text-zinc-300 underline underline-offset-2 transition-colors hover:text-emerald-400"
        >
          Read Terms & Conditions
        </Link>
        <span className="text-zinc-700">/</span>
        <Link
          to="/register"
          className="text-zinc-300 underline underline-offset-2 transition-colors hover:text-emerald-400"
        >
          Back to Registration
        </Link>
      </div>
    </PageWrapper>
  );
}

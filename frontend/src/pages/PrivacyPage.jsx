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
            Privacy &amp; Data Notice
          </h1>
        </div>
        <p className="text-[13px] text-zinc-400">
          Transparent overview of how otpX v2 encrypts, hashes, and cleans up data.
        </p>
      </div>

      <div className="flex flex-col gap-5 rounded-lg border border-zinc-800 bg-[#111113] p-6 text-[13px] leading-relaxed text-zinc-400">
        <div>
          <h2 className="text-sm font-medium text-zinc-100">
            1. Encrypted SMTP Credentials &amp; Hashed API Keys
          </h2>
          <p className="mt-1.5">
            To connect to your SMTP server and send OTP emails on your behalf,
            otpX stores your registered <code className="text-zinc-300">smtpEmail</code>,
            provider host/port, and your <code className="text-zinc-300">appPass</code>{" "}
            encrypted at rest using <code className="text-zinc-300">AES-256-GCM</code>.
            Your generated <code className="text-zinc-300">optx_...</code> API keys are
            stored exclusively as one-way <code className="text-zinc-300">SHA-256</code>{" "}
            hashes—raw keys are displayed only once at creation and cannot be
            recovered later.
          </p>
        </div>

        <div className="border-t border-zinc-800/80 pt-4">
          <h2 className="text-sm font-medium text-zinc-100">
            2. Temporary Hashed OTP Storage &amp; Auto-Deletion
          </h2>
          <p className="mt-1.5">
            When <code className="text-zinc-300">/api/send</code> is called, otpX
            stores the recipient <code className="text-zinc-300">userEmail</code>, a
            SHA-256 hash of the 6-digit OTP, <code className="text-zinc-300">requestId</code>,
            and an expiry timestamp. As soon as{" "}
            <code className="text-zinc-300">/api/verify</code> succeeds, that
            OTP document is deleted immediately. Unverified OTP documents are
            automatically purged by MongoDB TTL after 5 minutes.
          </p>
        </div>

        <div className="border-t border-zinc-800/80 pt-4">
          <h2 className="text-sm font-medium text-zinc-100">
            3. Developer Accounts, Key Control &amp; Upcoming V3
          </h2>
          <p className="mt-1.5">
            Developer account passwords are hashed with{" "}
            <code className="text-zinc-300">bcryptjs</code>, and Dashboard senders
            and keys are strictly isolated per <code className="text-zinc-300">userId</code>{" "}
            so you can rotate or delete keys and remove SMTP senders anytime. In
            upcoming v3, developer signup verification will run directly on our own
            official SDK.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 text-xs">
        <Link
          to="/terms"
          className="text-zinc-300 underline underline-offset-2 transition-colors hover:text-emerald-400"
        >
          Read Terms &amp; Conditions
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

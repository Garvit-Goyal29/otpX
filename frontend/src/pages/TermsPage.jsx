import { Link } from "react-router-dom";
import { ExclamationTriangleIcon } from "@heroicons/react/24/outline";
import { PageWrapper } from "../components/MotionPrimitives";

export default function TermsPage() {
  return (
    <PageWrapper className="flex flex-col gap-7 py-10">
      <div className="flex flex-col gap-1.5">
        <span className="font-mono text-[10.5px] uppercase tracking-widest text-zinc-500">
          Legal
        </span>
        <div className="flex items-center gap-2.5">
          <ExclamationTriangleIcon className="h-5 w-5 text-zinc-400" />
          <h1 className="font-heading text-3xl text-stone-100">
            Terms & Conditions
          </h1>
        </div>
        <p className="text-[13px] text-zinc-400">
          Please read these terms carefully before registering SMTP credentials
          on otpX.
        </p>
      </div>

      <div className="flex flex-col gap-2 rounded-lg border border-zinc-800 bg-[#111113] p-6 text-[13px] leading-relaxed text-zinc-400">
        <div>
          <h2 className="text-sm font-medium text-zinc-100">
            1. SMTP Provider Rate Limits & Account Restrictions
          </h2>
          <p className="mt-1.5">
            otpX dispatches OTP emails directly through the SMTP credentials you
            provide. Personal email services (such as Gmail, Outlook, Yahoo, and
            Zoho) enforce strict daily sending limits and anti-spam rules. High
            email bursts, invalid recipient addresses, or spam complaints can
            cause your email provider to throttle, temporarily lock, or restrict
            your email account. You accept full responsibility for staying
            within your SMTP provider&apos;s limits and policies. For higher
            volume, use a dedicated transactional relay like Brevo.
          </p>
        </div>

        <div className="border-t border-zinc-800/80 pt-4">
          <h2 className="text-sm font-medium text-zinc-100">
            2. Acceptable Use & API Key Safety
          </h2>
          <p className="mt-1.5">
            Use otpX only for legitimate user-requested OTPs (no bulk spam or
            phishing), and keep your <code className="text-zinc-300">apiKey</code>{" "}
            strictly on your backend server—never in browser code or public
            repos.
          </p>
        </div>

        <div className="border-t border-zinc-800/80 pt-4">
          <h2 className="text-sm font-medium text-zinc-100">
            3. Service Availability &amp; Rate Limits
          </h2>
          <p className="mt-1.5">
            otpX is provided &ldquo;as is&rdquo; without uptime guarantees. To
            protect developer SMTP accounts and prevent abuse, requests are
            rate-limited across authentication, registration,{" "}
            <code className="text-zinc-300">/api/send</code>, and{" "}
            <code className="text-zinc-300">/api/verify</code> endpoints.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 text-xs">
        <Link
          to="/privacy"
          className="text-zinc-300 underline underline-offset-2 transition-colors hover:text-emerald-400"
        >
          Read Privacy Notice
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

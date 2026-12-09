import { Link } from "react-router-dom";
import RegistrationCard from "../components/RegistrationCard";
import { PageWrapper } from "../components/MotionPrimitives";

export default function RegisterPage({ onRegistered }) {
  return (
    <PageWrapper className="flex flex-col gap-8 py-10 md:flex-row md:items-start">
      <div className="flex w-full flex-col gap-5 md:w-5/12">
        <div>
          <span className="font-mono text-[10.5px] uppercase tracking-widest text-zinc-500">
            Developer Onboarding
          </span>
          <h1 className="font-heading mt-1.5 text-3xl text-stone-100">
            Get Your API Key
          </h1>
          <p className="mt-2.5 text-[13px] leading-relaxed text-zinc-400">
            Register once with an email and SMTP App Password. otpX checks your
            connection live and returns an <code className="text-zinc-300">optx_...</code>{" "}
            key for <code className="text-zinc-300">/api/send</code> and{" "}
            <code className="text-zinc-300">/api/verify</code>.
          </p>
        </div>

        <div className="flex flex-col gap-3 rounded-lg border border-zinc-800 bg-[#111113] p-5 text-[12.5px] leading-relaxed text-zinc-400">
          <p className="font-medium text-zinc-200">Before you submit:</p>
          <p>
            1. Enable 2-Step Verification on your email account and generate a
            16-character App Password (or use your Brevo SMTP key).
          </p>
          <p>
            2. Currently, v1 issues one API key per email. Keep your key inside
            your backend environment variables.
          </p>
          <div className="pt-1">
            <Link
              to="/docs"
              className="text-xs text-zinc-300 underline underline-offset-2 hover:text-stone-100"
            >
              See integration code examples
            </Link>
          </div>
        </div>
      </div>

      <div className="w-full md:w-7/12">
        <RegistrationCard onRegistered={onRegistered} />
      </div>
    </PageWrapper>
  );
}

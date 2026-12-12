import { Link } from "react-router-dom";
import RegistrationCard from "../components/RegistrationCard";
import { PageWrapper } from "../components/MotionPrimitives";

export default function RegisterPage({ onRegistered }) {
  return (
    <PageWrapper className="flex min-h-[calc(100vh-3.5rem)] w-full flex-col justify-center gap-5 py-10 md:flex-row md:items-center">
      <div className="flex w-full flex-col gap-6 md:w-[55%]">
        <div>
          <span className="font-mono text-[10.5px] uppercase tracking-widest text-zinc-500">
            Developer Onboarding
          </span>
          <h1 className="font-heading mt-2 text-3xl text-stone-100 sm:text-4xl">
            Get Your API Key
          </h1>
          <p className="mt-3 text-[13.5px] leading-relaxed text-zinc-400">
            Register once with an email and SMTP App Password. otpX checks your
            connection live and returns an <code className="text-zinc-300">optx_...</code>{" "}
            key for <code className="text-zinc-300">/api/send</code> and{" "}
            <code className="text-zinc-300">/api/verify</code>.
          </p>
        </div>

        <div className="flex flex-col gap-3.5 rounded-lg border border-zinc-800 bg-[#111113] p-6 text-[13px] leading-relaxed text-zinc-400">
          <p className="font-medium text-zinc-200">Before you submit:</p>
          <p>
            1. Enable 2-Step Verification on your email account and generate a
            16-character App Password (or use your Brevo SMTP key).
          </p>
          <p>
            2. Guest mode issues one API key per email. Need multiple keys,
            rotation, or recovery for a lost guest key?{" "}
            <Link
              to="/signup"
              className="text-emerald-400 underline underline-offset-2 hover:text-emerald-300"
            >
              Create an account
            </Link>{" "}
            to manage &amp; reclaim keys in the Dashboard.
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

      <div className="w-full md:w-[45%]">
        <RegistrationCard onRegistered={onRegistered} />
      </div>
    </PageWrapper>
  );
}

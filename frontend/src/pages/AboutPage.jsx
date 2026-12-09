import { Link } from "react-router-dom";
import {
  ArrowRightIcon,
  CodeBracketIcon,
  KeyIcon,
  ShieldCheckIcon,
  UserIcon,
} from "@heroicons/react/24/outline";
import { FadeUp, HoverCard, PageWrapper } from "../components/MotionPrimitives";

export default function AboutPage() {
  return (
    <PageWrapper className="flex flex-col gap-8 py-10">
      {/* Section 1: About otpX */}
      <section id="otpx" className="flex scroll-mt-16 flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <span className="font-mono text-[10.5px] uppercase tracking-widest text-zinc-500">
            About otpX
          </span>
          <h1 className="font-heading text-3xl text-stone-100">
            Less repetitive code. More meaningful development.
          </h1>
        </div>

        <div className="flex flex-col gap-3 rounded-lg border border-zinc-800 bg-[#111113] p-6 text-[13px] leading-relaxed text-zinc-400">
          <p>
            <strong className="font-medium text-zinc-200">otpX</strong> was born
            from a simple question: Why should developers repeatedly write the
            same code for OTP generation, email delivery, expiration, and
            verification?
          </p>
          <p>
            As a developer, I experienced this repetitive process while building
            web applications. This inspired me to create otpX — a developer-first
            API platform that simplifies OTP management through simple API calls.
          </p>
          <p>
            With its Bring Your Own SMTP (BYOS) approach, developers can connect
            their existing email provider while otpX handles the OTP lifecycle.
          </p>
          <p>
            Our goal is simple: reduce repetitive backend development and help
            developers focus on building what actually matters.
          </p>
          <p className="pt-1 font-medium text-stone-200">
            Less repetitive code. More meaningful development.
          </p>
        </div>
      </section>

      {/* Section 2: About the Creator */}
      <FadeUp>
        <section
          id="creator"
          className="flex scroll-mt-16 flex-col gap-4 border-t border-zinc-800/80 pt-8"
        >
          <div className="flex items-center gap-2">
            <UserIcon className="h-4 w-4 text-zinc-400" />
            <h2 className="font-heading text-xl text-stone-100">
              About the Creator
            </h2>
          </div>

          <div className="flex flex-col gap-3 rounded-lg border border-zinc-800 bg-[#111113] p-6 text-[13px] leading-relaxed text-zinc-400">
            <p>
              I&apos;m{" "}
              <strong className="font-medium text-zinc-200">
                Garvit Goyal
              </strong>
              , a Computer Science and Engineering student at Medi-Caps
              University, Indore, and a software developer with a strong
              interest in backend development, APIs, and cloud technologies.
            </p>
            <p>
              I enjoy exploring how technology works behind the scenes and
              building solutions that simplify real-world problems. While
              developing full-stack applications, I realized how much time
              developers spend implementing repetitive functionalities. This
              observation inspired me to build otpX.
            </p>
            <p>
              My vision is to create practical, accessible, and
              developer-friendly tools that reduce unnecessary complexity and
              allow developers to focus on innovation.
            </p>
            <p className="font-medium text-zinc-200">
              otpX is a step towards that vision — built by a developer, for
              developers.
            </p>
          </div>
        </section>
      </FadeUp>

    </PageWrapper>
  );
}

"use client";

import Link from "next/link";
import { TextAnimate } from "@/components/ui/text-animate";

export default function HomeHero() {
  return (
    <section className="relative isolate min-h-[100dvh] overflow-hidden bg-paper text-ink">
      <div
        aria-hidden="true"
        className="absolute inset-y-0 right-0 w-[32%] bg-brand-deep sm:w-[42%]"
      />
      <div
        aria-hidden="true"
        className="absolute bottom-28 right-[32%] hidden h-40 w-40 bg-gold sm:block sm:right-[42%]"
      />
      <div className="relative flex min-h-[100dvh] flex-col justify-center px-4 pb-28 pt-24 sm:px-8 lg:pl-32 lg:pt-10">
        <p className="text-[11px] tracking-[0.32em] text-neutral-500">ATELIER · SS26</p>
        <TextAnimate
          as="h1"
          by="text"
          animation="blurInUp"
          duration={0.6}
          startOnView={false}
          className="mt-4 text-[clamp(3.75rem,16vw,8rem)] font-medium leading-[0.85] tracking-tight"
        >
          ANSWER
        </TextAnimate>
        <TextAnimate
          as="p"
          by="word"
          animation="fadeIn"
          delay={0.2}
          startOnView={false}
          className="mt-5 max-w-sm text-base text-neutral-600 sm:text-lg"
        >
          发现生活中的美好细节
        </TextAnimate>
        <Link
          href="#shop"
          className="mt-8 inline-flex h-11 min-h-11 w-fit items-center bg-ink px-6 text-sm text-paper"
        >
          选购
        </Link>
      </div>
    </section>
  );
}

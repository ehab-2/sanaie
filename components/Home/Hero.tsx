"use client";

import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "@/components/common/LanguageProvider";

function Hero() {
  const { locale, t } = useLanguage();

  return (
    <section className="relative flex flex-col overflow-hidden border-b border-border lg:min-h-144 lg:justify-center">

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 py-8 sm:px-6 sm:py-10 md:px-10 md:py-12 lg:py-14">
        <div className={`mx-auto max-w-2xl text-center lg:mx-0 lg:max-w-[48%] xl:max-w-[52%] ${locale === "ar" ? "lg:text-right" : "lg:text-left"}`}>
          <h1 className="font-heading text-[40px] font-bold leading-[1.3] tracking-[-0.02em] text-foreground md:tracking-tighter md:text-5xl xl:text-[55px]">
            {t("Find trusted ")}
            <span className="text-primary">{t("craftspeople")}</span>
            {t(" for any job")}
            <span className="text-primary">.</span>
          </h1>

          <p className="mx-auto mt-6 max-w-md text-sm leading-relaxed text-muted-foreground sm:max-w-lg sm:text-[15px] md:text-base lg:mx-0 xl:max-w-xl xl:text-[17px]">
            {t("A vetted directory of plumbers, electricians, carpenters and technicians. Real portfolios, verified ratings and a direct line on WhatsApp.")}
          </p>

          <div className="mt-8 flex justify-center lg:justify-start">
            <Link
              href="/craftspeople"
              className="inline-flex items-center justify-center rounded-md bg-primary px-5 py-3.5 text-sm font-medium text-primary-foreground hover:bg-foreground"
            >
              {t("Browse craftspeople")}
            </Link>
          </div>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="hidden lg:absolute lg:inset-y-0 lg:right-0 lg:grid lg:w-[56%] lg:place-items-center lg:overflow-hidden lg:py-12 lg:pl-[12%] lg:pr-[3%] lg:[clip-path:polygon(20%_0,100%_0,100%_100%,0_100%)] rtl:lg:right-auto rtl:lg:left-0 rtl:lg:pl-[3%] rtl:lg:pr-[12%] rtl:lg:[clip-path:polygon(0_0,80%_0,100%_100%,0_100%)]"
      >
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(hsl(var(--foreground)/0.05)_1px,transparent_1px),linear-gradient(90deg,hsl(var(--foreground)/0.05)_1px,transparent_1px)] bg-size-[32px_32px] mask-[radial-gradient(closest-side_at_56%_54%,#000_40%,transparent_100%)]" />
        <Image
          src="/hero-art.svg"
          alt=""
          width={500}
          height={500}
          loading="eager"
          className="relative h-auto w-full max-w-120"
        />
      </div>
    </section>
  );
}

export default Hero;

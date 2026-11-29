import Image from "next/image";
import Link from "next/link";

function Hero() {
  return (
    <section className="relative flex flex-col overflow-hidden border-b border-border lg:min-h-144 lg:justify-center">

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 py-8 sm:px-6 sm:py-10 md:px-10 md:py-12 lg:py-14">
        <div className="mx-auto max-w-2xl text-center lg:mx-0 lg:max-w-[48%] lg:text-left xl:max-w-[52%]">
          <h1 className="font-heading text-[40px] font-bold leading-[1.05] tracking-[-0.03em] text-foreground md:text-5xl xl:text-6xl">
            Find the best trusted{" "}
            <span className="text-primary">craftspeople</span> for your needs
            <span className="text-primary">.</span>
          </h1>

          <p className="mx-auto mt-6 max-w-md text-sm leading-relaxed text-muted-foreground sm:max-w-lg sm:text-[15px] md:text-base lg:mx-0 xl:max-w-xl xl:text-lg">
            A vetted directory of plumbers, electricians, carpenters and
            technicians. Real portfolios, verified ratings and a direct line on
            WhatsApp.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
            <Link
              href="/craftspeople"
              className="inline-flex items-center justify-center rounded-md bg-primary px-5 py-3.5 text-center text-sm font-medium text-primary-foreground hover:bg-foreground"
            >
              Browse craftspeople
            </Link>
          </div>
        </div>
      </div>
      <div
        aria-hidden="true"
        className="relative hidden w-full overflow-hidden lg:absolute lg:inset-y-0 lg:right-0 lg:block lg:w-[56%]"
      >
        <div className="relative grid place-items-center border-t border-primary/60 px-4 py-8 sm:py-10 lg:absolute lg:inset-0 lg:border-t-0 lg:py-12 lg:pl-[12%] lg:pr-[3%] lg:[clip-path:polygon(20%_0,100%_0,100%_100%,0_100%)]">
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(hsl(var(--foreground)/0.05)_1px,transparent_1px),linear-gradient(90deg,hsl(var(--foreground)/0.05)_1px,transparent_1px)] bg-size-[32px_32px] mask-[radial-gradient(closest-side_at_56%_54%,#000_40%,transparent_100%)]" />
          <Image
            className="relative h-auto w-full max-w-100 sm:max-w-120 md:max-w-150 lg:max-w-120"
            width={500}
            height={500}
            src={"/hero-art.svg"}
            alt={""}
          />
        </div>
      </div>
    </section>
  );
}

export default Hero;

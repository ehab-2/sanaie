"use client";
import { Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

export default function SiteHeader() {
  const [open, setOpen] = useState<boolean>(false);

  return (
    <section className="sticky top-0 z-40 border-b border-border bg-background">
      <div className="mx-auto flex h-16 max-w-350 items-center gap-8 px-5 md:h-20 md:px-10">
        <Link
          href="/"
          className="flex items-center"
          onClick={() => setOpen(false)}
          aria-label="Sanaie"
        >
          <Image src="/logo.png" alt="Logo" width={100} height={40} />
        </Link>

        <div className="ms-auto flex items-center gap-2 md:gap-3">
          <nav className="hidden items-center gap-3 md:flex">
            <Link
              href="/login"
              className="rounded-md border border-border bg-card px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.16em] text-foreground shadow-sm transition-colors hover:border-foreground hover:bg-foreground hover:text-background"
            >
              Log In
            </Link>
            <Link
              href="/sign-up"
              className="rounded-md bg-primary px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.16em] text-background shadow-sm transition-colors hover:bg-foreground hover:text-primary-foreground"
            >
              Sign Up
            </Link>
          </nav>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-label="Menu"
            aria-expanded={open}
            className="rounded-md border border-border bg-card p-2.5 text-foreground shadow-sm transition-colors hover:border-foreground md:hidden"
          >
            {open ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </div>

      {open ? (
        <div className="border-t border-border bg-background md:hidden">
          <div className="mx-auto flex max-w-360 flex-col gap-2 px-5 py-4">
            <Link
              href="/login"
              onClick={() => setOpen(false)}
              className="rounded-md border border-border bg-card px-5 py-3 text-center font-mono text-[10px] uppercase tracking-[0.16em] text-foreground shadow-sm"
            >
              Log In
            </Link>
            <Link
              href="/sign-up"
              onClick={() => setOpen(false)}
              className="rounded-md bg-primary px-5 py-3 text-center font-mono text-[10px] uppercase tracking-[0.16em] text-background shadow-sm"
            >
              Sign Up
            </Link>
          </div>
        </div>
      ) : null}
    </section>
  );
}

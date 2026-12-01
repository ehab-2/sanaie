"use client";

import { Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { logout } from "@/lib/actions/auth";
import type { Role } from "@/lib/generated/prisma/enums";
import { useLanguage } from "@/components/common/LanguageProvider";
import LanguageToggleButton from "@/components/common/LanguageToggleButton";

type NavbarMenuProps = {
  role: Role | null;
  craftsmanProfileId: string | null;
};

const desktopLinkClass =
  "rounded-md border border-border bg-card px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.16em] text-foreground shadow-sm transition-colors hover:border-foreground hover:bg-foreground hover:text-background";
const desktopPrimaryLinkClass =
  "rounded-md bg-primary px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.16em] text-background shadow-sm transition-colors hover:bg-foreground hover:text-primary-foreground";
const mobileLinkClass =
  "rounded-md border border-border bg-card px-5 py-3 text-center font-mono text-[10px] uppercase tracking-[0.16em] text-foreground shadow-sm";
const mobilePrimaryLinkClass =
  "rounded-md bg-primary px-5 py-3 text-center font-mono text-[10px] uppercase tracking-[0.16em] text-background shadow-sm";
const mobileLanguageClass =
  "rounded-md border border-border bg-card px-5 py-3 text-center font-mono text-[10px] uppercase tracking-[0.16em] text-foreground shadow-sm";

function SignOutForm({
  mobile,
  onClick,
  label,
}: {
  mobile?: boolean;
  onClick?: () => void;
  label: string;
}) {
  return (
    <form action={logout} className={mobile ? "w-full" : undefined}>
      <button
        type="submit"
        onClick={onClick}
        className={
          mobile
            ? `${mobileLinkClass} w-full`
            : desktopLinkClass
        }
      >
        {label}
      </button>
    </form>
  );
}

export default function NavbarMenu({
  role,
  craftsmanProfileId,
}: NavbarMenuProps) {
  const [open, setOpen] = useState<boolean>(false);
  const { t } = useLanguage();
  const joinHref = role === null ? "/sign-up?next=%2Fjoin" : "/join";
  const closeMenu = () => setOpen(false);
  const signOutLabel = t("Sign out");

  return (
    <section className="sticky top-0 z-40 border-b border-border bg-background">
      <div className="mx-auto flex h-16 max-w-350 items-center gap-8 px-5 md:h-20 md:px-10">
        <Link
          href="/"
          className="flex items-center"
          onClick={closeMenu}
          aria-label="Sanaie"
        >
          <Image src="/logo.png" alt="Logo" width={100} height={40} />
        </Link>

        <div className="ms-auto flex items-center gap-2 md:gap-3">
          <nav className="hidden items-center gap-3 md:flex">
            {role === null ? (
              <>
                <Link href="/login" className={desktopLinkClass}>
                  {t("Sign in")}
                </Link>
                <Link href="/sign-up" className={desktopPrimaryLinkClass}>
                  {t("Sign up")}
                </Link>
              </>
            ) : role === "USER" ? (
              <>
                <SignOutForm label={signOutLabel} />
                <Link href={joinHref} className={desktopPrimaryLinkClass}>
                  {t("Join as craftsman")}
                </Link>
              </>
            ) : role === "ADMIN" ? (
              <>
                <Link href="/dashboard" className={desktopPrimaryLinkClass}>
                  {t("Dashboard")}
                </Link>
                <SignOutForm label={signOutLabel} />
              </>
            ) : (
              <>
                {craftsmanProfileId ? (
                  <Link
                    href="/my-profile"
                    className={desktopPrimaryLinkClass}
                  >
                    {t("My Profile")}
                  </Link>
                ) : null}
                <SignOutForm label={signOutLabel} />
              </>
            )}
            <LanguageToggleButton className={desktopLinkClass} />
          </nav>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-label={t("Menu")}
            aria-expanded={open}
            className="rounded-md border border-border bg-card p-2.5 text-foreground shadow-sm transition-colors hover:border-foreground md:hidden"
          >
            {open ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </div>

      {open ? (
        <div className="border-t border-border bg-background md:hidden">
          <nav className="mx-auto flex max-w-360 flex-col gap-2 px-5 py-4">
            {role === null ? (
              <>
                <Link
                  href="/login"
                  onClick={closeMenu}
                  className={mobileLinkClass}
                >
                  {t("Sign in")}
                </Link>
                <Link
                  href="/sign-up"
                  onClick={closeMenu}
                  className={mobilePrimaryLinkClass}
                >
                  {t("Sign up")}
                </Link>
              </>
            ) : role === "USER" ? (
              <>
                <SignOutForm mobile onClick={closeMenu} label={signOutLabel} />
                <Link
                  href={joinHref}
                  onClick={closeMenu}
                  className={mobilePrimaryLinkClass}
                >
                  {t("Join as craftsman")}
                </Link>
              </>
            ) : role === "ADMIN" ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={closeMenu}
                  className={mobilePrimaryLinkClass}
                >
                  {t("Dashboard")}
                </Link>
                <SignOutForm mobile onClick={closeMenu} label={signOutLabel} />
              </>
            ) : (
              <>
                {craftsmanProfileId ? (
                  <Link
                    href="/my-profile"
                    onClick={closeMenu}
                    className={mobilePrimaryLinkClass}
                  >
                    {t("My Profile")}
                  </Link>
                ) : null}
                <SignOutForm mobile onClick={closeMenu} label={signOutLabel} />
              </>
            )}
            <LanguageToggleButton
              className={mobileLanguageClass}
              onClick={closeMenu}
            />
          </nav>
        </div>
      ) : null}
    </section>
  );
}

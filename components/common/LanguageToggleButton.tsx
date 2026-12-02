"use client";

import { useLanguage } from "@/components/common/LanguageProvider";

export default function LanguageToggleButton({
  className,
  onClick,
}: {
  className: string;
  onClick?: () => void;
}) {
  const { locale, setLocale, t } = useLanguage();

  function toggleLanguage() {
    setLocale(locale === "ar" ? "en" : "ar");
    onClick?.();
  }

  return (
    <button
      type="button"
      onClick={toggleLanguage}
      aria-label={t("Switch language to {language}", {
        language: locale === "ar" ? "English" : "Arabic",
      })}
      className={`${className} cursor-pointer`}
    >
      {locale === "ar" ? "English" : "العربية"}
    </button>
  );
}

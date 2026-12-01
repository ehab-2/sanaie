"use client";

import { useLanguage } from "@/components/common/LanguageProvider";

export default function LocalizedText({ text }: { text: string }) {
  const { t } = useLanguage();
  return t(text);
}

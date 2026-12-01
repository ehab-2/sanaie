"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  getDocumentLanguage,
  translate,
  type Locale,
} from "@/lib/i18n";

const LOCALE_COOKIE = "sanaie_locale";
const LOCALE_CHANNEL = "sanaie-locale";

type LanguageContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (text: string, values?: Record<string, string | number>) => string;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

function applyLocale(locale: Locale) {
  const documentLanguage = getDocumentLanguage(locale);
  document.documentElement.lang = documentLanguage;
  document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
}

export function LanguageProvider({
  children,
  initialLocale,
}: {
  children: ReactNode;
  initialLocale: Locale;
}) {
  const [locale, setCurrentLocale] = useState(initialLocale);
  const channelRef = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    if (typeof BroadcastChannel === "undefined") {
      return;
    }

    const channel = new BroadcastChannel(LOCALE_CHANNEL);
    channel.onmessage = (event: MessageEvent<unknown>) => {
      if (event.data !== "ar" && event.data !== "en") {
        return;
      }

      applyLocale(event.data);
      setCurrentLocale(event.data);
    };
    channelRef.current = channel;

    return () => {
      channel.close();
      channelRef.current = null;
    };
  }, []);

  const setLocale = useCallback((nextLocale: Locale) => {
    document.cookie = `${LOCALE_COOKIE}=${nextLocale}; Path=/; Max-Age=31536000; SameSite=Lax`;
    applyLocale(nextLocale);
    setCurrentLocale(nextLocale);
    channelRef.current?.postMessage(nextLocale);
  }, []);

  const value = useMemo(
    () => ({
      locale,
      setLocale,
      t: (text: string, values?: Record<string, string | number>) =>
        translate(text, locale, values),
    }),
    [locale, setLocale],
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider.");
  }

  return context;
}
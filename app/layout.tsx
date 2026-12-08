import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Cairo, Ubuntu } from "next/font/google";
import { LanguageProvider } from "@/components/common/LanguageProvider";
import { Toaster } from "sonner";
import "./globals.css";

const ubuntu = Ubuntu({
  variable: "--font-ubuntu",
  subsets: ["latin"],
  weight: ["300", "400", "500", "700"],
  display: "swap",
});

const cairo = Cairo({
  variable: "--font-cairo",
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Sanaie",
  description: "دليل الصنايعية والفنيين الموثوقين في مصر.",
};

export const instant = false;

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const savedLocale = (await cookies()).get("sanaie_locale")?.value;
  const locale = savedLocale === "en" ? "en" : "ar";

  return (
    <html
      lang={locale === "ar" ? "ar-EG" : "en"}
      dir={locale === "ar" ? "rtl" : "ltr"}
      data-scroll-behavior="smooth"
      className={`${ubuntu.variable} ${cairo.variable} h-full`}
    >
      <body className="min-h-full flex flex-col bg-background font-body text-foreground antialiased">
        <LanguageProvider initialLocale={locale}>{children}</LanguageProvider>
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}

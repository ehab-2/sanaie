import { Suspense } from "react";
import { connection } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import FooterContent from "./FooterContent";

async function FooterContentWithSession() {
  await connection();
  const user = await getCurrentUser();

  return (
    <FooterContent
      role={user?.role ?? null}
      hasCraftsmanProfile={Boolean(user?.craftsmanProfile)}
    />
  );
}

export default function SiteFooter() {
  return (
    <Suspense fallback={null}>
      <FooterContentWithSession />
    </Suspense>
  );
}

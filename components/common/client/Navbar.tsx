import { Suspense } from "react";
import Image from "next/image";
import { connection } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import NavbarMenu from "@/components/common/client/NavbarMenu";

function NavbarFallback() {
  return (
    <section className="sticky top-0 z-40 border-b border-border bg-background">
      <div className="mx-auto flex h-16 max-w-350 items-center gap-8 px-5 md:h-20 md:px-10">
        <Image src="/logo.png" alt="Logo" width={100} height={40} />
      </div>
    </section>
  );
}

async function NavbarContent() {
  await connection();
  const user = await getCurrentUser();

  return (
    <NavbarMenu
      role={user?.role ?? null}
      craftsmanProfileId={user?.craftsmanProfile?.id ?? null}
    />
  );
}

export default function Navbar() {
  return (
    <Suspense fallback={<NavbarFallback />}>
      <NavbarContent />
    </Suspense>
  );
}

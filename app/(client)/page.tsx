import { Suspense } from "react";
import { LoadingPage } from "@/components/common/LoadingPage";
import Hero from "@/components/Home/Hero";
import TrustedCraftsmen from "@/components/Home/TrustedCraftsmen";

export default function Home() {
  return (
    <>
      <Hero />
      <Suspense fallback={<LoadingPage message="Loading craftspeople..." />}>
        <TrustedCraftsmen />
      </Suspense>
    </>
  );
}


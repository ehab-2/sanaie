import PageHeader from "../common/PageHeader";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getTrustedCraftsmen } from "@/lib/queries/directory";
import { getCurrentUser } from "@/lib/auth/session";
import { connection } from "next/server";
import SearchBar from "../common/client/SearchBar";
import { CraftsmenGrid } from "../common/client/CraftsmenGrid";
import LocalizedText from "@/components/common/LocalizedText";

const FEATURED_CRAFTSMEN_LIMIT = 6;

async function TrustedCraftsmen({ isLoading = false }: { isLoading?: boolean }) {
  await connection();
  const user = await getCurrentUser();
  const excludeCraftsmanId =
    user?.role === "CRAFTSMAN" ? user.craftsmanProfile?.id : undefined;
  const craftsmen = (
    await getTrustedCraftsmen(
      FEATURED_CRAFTSMEN_LIMIT + 1 + (excludeCraftsmanId ? 1 : 0)
    )
  )
    .filter((craftsman) => craftsman.id !== excludeCraftsmanId)
    .slice(0, FEATURED_CRAFTSMEN_LIMIT + 1);

  return (
    <section className="scroll-mt-24">
      <div className="mx-auto max-w-360 px-5 pt-12 md:px-10 md:pt-16">
        <PageHeader
          title={"Trusted craftspeople"}
          subTitle={
            "Skilled local specialists for every trade reviewed, experienced, and one click away."
          }
        />
        <div className="mt-7">
          <SearchBar />
        </div>
      </div>

      <div className="mx-auto max-w-360 px-5 py-10 md:px-10 md:py-12">
        <CraftsmenGrid
          craftsmen={craftsmen}
          limit={FEATURED_CRAFTSMEN_LIMIT}
          isLoading={isLoading}
        />
        {craftsmen.length > FEATURED_CRAFTSMEN_LIMIT && (
          <div className="mt-12 flex justify-center">
            <Link
              href="/craftspeople"
              className="inline-flex items-center gap-2 rounded-md border border-foreground px-6 py-3.5 font-mono text-[10px] uppercase tracking-[0.16em] text-foreground shadow-sm transition-colors hover:bg-foreground hover:text-background"
            >
              <LocalizedText text="Show all craftspeople" />
              <ArrowRight size={14} className="rtl:-scale-x-100" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

export default TrustedCraftsmen;

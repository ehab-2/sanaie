import { CraftsmenGrid } from "@/components/common/client/CraftsmenGrid";
import PageHeader from "@/components/common/PageHeader";
import SearchBar from "@/components/common/client/SearchBar";
import { governorate } from "@/data/governorates";
import { trades } from "@/data/trades";
import { CraftspeopleLoading } from "@/components/common/client/CraftspeopleLoading";
import { searchCraftsmenPage } from "@/lib/queries/directory";
import { Suspense } from "react";
import { connection } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";

type CraftsPeopleSearchParams = Promise<{
  trade?: string | string[];
  governorate?: string | string[];
  q?: string | string[];
}>;

async function CraftsPeopleResults({
  searchParams,
}: {
  searchParams: CraftsPeopleSearchParams;
}) {
  await connection();
  const params = await searchParams;
  const user = await getCurrentUser();
  const excludeCraftsmanId =
    user?.role === "CRAFTSMAN" ? user.craftsmanProfile?.id : undefined;
  const tradeParam = Array.isArray(params.trade)
    ? params.trade[0]
    : params.trade;
  const governorateParam = Array.isArray(params.governorate)
    ? params.governorate[0]
    : params.governorate;
  const queryParam = Array.isArray(params.q) ? params.q[0] : params.q;
  const tradeQuery = tradeParam?.trim().toLowerCase() ?? "";
  const textQuery = queryParam?.trim().toLowerCase() ?? "";
  const governorateSlug =
    governorateParam && governorateParam.trim().toLowerCase() !== "all"
      ? governorateParam.trim().toLowerCase()
      : "";
  const validTrade =
    !tradeQuery ||
    trades.some(
      (item) =>
        item.slug === tradeQuery || item.label.toLowerCase() === tradeQuery,
    );
  const validGovernorate =
    !governorateSlug ||
    governorate.some((item) => item.slug === governorateSlug);

  const directoryFilters = {
    trade: tradeQuery || undefined,
    governorate: governorateSlug || undefined,
    q: queryParam?.trim() || undefined,
  };
  const searchPage =
    validTrade && validGovernorate
      ? await searchCraftsmenPage(directoryFilters)
      : { craftsmen: [], nextOffset: null };
  const filteredCraftsmen = searchPage.craftsmen.filter(
    (craftsman) => craftsman.id !== excludeCraftsmanId,
  );

  return (
    <section className="scroll-mt-24">
      <div className="mx-auto max-w-360 px-5 pt-12 md:px-10 md:pt-16">
        <PageHeader
          title={"All craftspeople"}
          subTitle={
            "Every verified craftsman in the directory. Filter by trade and governorate to narrow the list."
          }
        />
        <div className="mt-7">
          <SearchBar
            key={`${tradeQuery}-${governorateSlug}-${textQuery}`}
            initialTrade={
              validTrade && tradeQuery
                ? (trades.find(
                    (item) =>
                      item.slug === tradeQuery ||
                      item.label.toLowerCase() === tradeQuery,
                  )?.slug ?? "all")
                : "all"
            }
            initialGovernorate={
              validGovernorate && governorateSlug ? governorateSlug : "all"
            }
            initialQuery={queryParam ?? ""}
          />
        </div>
      </div>

      <div className="mx-auto max-w-360 px-5 py-10 md:px-10 md:py-12">
        <CraftsmenGrid
          key={JSON.stringify([
            tradeQuery,
            governorateSlug,
            textQuery,
            searchPage.craftsmen.map((craftsman) => [
              craftsman.id,
              craftsman.name,
              craftsman.tradeLabel,
              craftsman.governorate,
              craftsman.about,
              craftsman.rating,
              craftsman.reviewsCount,
            ]),
          ])}
          craftsmen={filteredCraftsmen}
          paginationFilters={directoryFilters}
          nextOffset={searchPage.nextOffset}
        />
      </div>
    </section>
  );
}

function CraftsPeople({
  searchParams,
}: {
  searchParams: CraftsPeopleSearchParams;
}) {
  return (
    <Suspense fallback={<CraftspeopleLoading />}>
      <CraftsPeopleResults searchParams={searchParams} />
    </Suspense>
  );
}

export default CraftsPeople;

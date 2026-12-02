"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CraftsmanDirectoryEntry } from "@/types/craftsman";
import { CraftsmanCard } from "./CraftsmanCard";
import { CraftsmenGridSkeleton } from "./CraftsmenGridSkeleton";
import { useLanguage } from "@/components/common/LanguageProvider";
import { loadMoreCraftsmen } from "@/lib/actions/directory";

type CraftsmanFilters = {
  trade?: string;
  governorate?: string;
  q?: string;
};

interface CraftsmenGridProps {
  craftsmen: CraftsmanDirectoryEntry[];
  limit?: number;
  isLoading?: boolean;
  paginationFilters?: CraftsmanFilters;
  nextOffset?: number | null;
}

export function CraftsmenGrid({
  craftsmen,
  limit,
  isLoading = false,
  paginationFilters,
  nextOffset,
}: CraftsmenGridProps) {
  const { t } = useLanguage();
  const [additionalCraftsmen, setAdditionalCraftsmen] = useState<
    CraftsmanDirectoryEntry[]
  >([]);
  const [hasMore, setHasMore] = useState(nextOffset != null);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const nextOffsetRef = useRef(nextOffset ?? null);
  const isLoadingRef = useRef(false);
  const paginationEnabled = paginationFilters !== undefined;
  const trade = paginationFilters?.trade;
  const selectedGovernorate = paginationFilters?.governorate;
  const query = paginationFilters?.q;

  const loadNextPage = useCallback(async () => {
    const offset = nextOffsetRef.current;
    if (!paginationEnabled || offset === null || isLoadingRef.current) {
      return;
    }

    isLoadingRef.current = true;
    setIsLoadingMore(true);
    setLoadError(false);

    try {
      const page = await loadMoreCraftsmen(
        {
          trade,
          governorate: selectedGovernorate,
          q: query,
        },
        offset,
      );
      setAdditionalCraftsmen((current) => {
        const existingIds = new Set(
          [...craftsmen, ...current].map((craftsman) => craftsman.id),
        );
        return [
          ...current,
          ...page.craftsmen.filter(
            (craftsman) => !existingIds.has(craftsman.id),
          ),
        ];
      });
      nextOffsetRef.current = page.nextOffset;
      setHasMore(page.nextOffset !== null);
    } catch (error) {
      console.error("Failed to load more craftspeople.", error);
      setLoadError(true);
    } finally {
      isLoadingRef.current = false;
      setIsLoadingMore(false);
    }
  }, [craftsmen, paginationEnabled, query, selectedGovernorate, trade]);

  useEffect(() => {
    if (
      !paginationEnabled ||
      !hasMore ||
      isLoadingMore ||
      loadError ||
      typeof IntersectionObserver === "undefined"
    ) {
      return;
    }

    const sentinel = sentinelRef.current;
    if (!sentinel) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          void loadNextPage();
        }
      },
      { rootMargin: "400px 0px" },
    );
    observer.observe(sentinel);

    return () => observer.disconnect();
  }, [hasMore, isLoadingMore, loadError, loadNextPage, paginationEnabled]);

  if (isLoading) {
    return <CraftsmenGridSkeleton count={limit ?? 6} />;
  }

  const loadedCraftsmen = [...craftsmen, ...additionalCraftsmen];
  if (loadedCraftsmen.length === 0) {
    return (
      <div className="rounded-md border border-dashed border-border bg-card/60 px-6 py-14 text-center">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
          {t("NO CRAFTSMEN FOUND")}
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          {t("No craftsmen match the current selection yet. Try another trade or governorate.")}
        </p>
      </div>
    );
  }

  const visibleCraftsmen =
    limit !== undefined ? loadedCraftsmen.slice(0, limit) : loadedCraftsmen;

  return (
    <>
      <div
        className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
        aria-busy={isLoadingMore}
      >
        {visibleCraftsmen.map((craftsman) => (
          <CraftsmanCard key={craftsman.id} craftsman={craftsman} />
        ))}
      </div>
      {paginationEnabled && hasMore && (
        <>
          {isLoadingMore && (
            <div className="mt-5">
              <CraftsmenGridSkeleton
                count={3}
                message={t("Loading more craftspeople...")}
              />
            </div>
          )}
          <div ref={sentinelRef} aria-hidden="true" className="h-px" />
          {loadError && (
            <div className="mt-6 text-center">
              <p role="alert" className="text-sm text-destructive">
                {t("Could not load more craftspeople.")}
              </p>
              <button
                type="button"
                onClick={() => void loadNextPage()}
                className="mt-2 font-mono text-[11px] uppercase tracking-[0.12em] underline underline-offset-4"
              >
                {t("Try again")}
              </button>
            </div>
          )}
        </>
      )}
    </>
  );
}

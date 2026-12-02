"use server";

import { headers } from "next/headers";
import { governorate } from "@/data/governorates";
import { trades } from "@/data/trades";
import { getCurrentUser } from "@/lib/auth/session";
import { rateLimitPublicRequest } from "@/lib/security/rate-limit";
import {
  CRAFTSMEN_PAGE_SIZE,
  searchCraftsmenPage,
} from "@/lib/queries/directory";
import type { CraftsmanDirectoryFilters } from "@/lib/repositories/craftsman.repo";

function normalizeOptionalString(value: unknown, field: string) {
  if (value === undefined) {
    return undefined;
  }
  if (typeof value !== "string") {
    throw new Error(`Invalid ${field} filter.`);
  }

  return value.trim();
}

export async function loadMoreCraftsmen(
  filters: CraftsmanDirectoryFilters,
  offset: number
) {
  const rateLimit = await rateLimitPublicRequest(
    "directory",
    await headers()
  );
  if (!rateLimit.allowed) {
    throw new Error(
      `Too many directory requests. Try again in ${rateLimit.retryAfterSeconds} seconds.`
    );
  }

  if (
    !Number.isSafeInteger(offset) ||
    offset < 0 ||
    offset % CRAFTSMEN_PAGE_SIZE !== 0
  ) {
    throw new Error("Invalid craftsman page offset.");
  }
  if (!filters || typeof filters !== "object") {
    throw new Error("Invalid craftsman directory filters.");
  }

  const trade = normalizeOptionalString(filters.trade, "trade")?.toLowerCase();
  const selectedGovernorate = normalizeOptionalString(
    filters.governorate,
    "governorate"
  )?.toLowerCase();
  const query = normalizeOptionalString(filters.q, "search");

  if (
    trade &&
    !trades.some(
      (item) => item.slug === trade || item.label.toLowerCase() === trade
    )
  ) {
    throw new Error("Invalid trade filter.");
  }
  if (
    selectedGovernorate &&
    !governorate.some((item) => item.slug === selectedGovernorate)
  ) {
    throw new Error("Invalid governorate filter.");
  }

  const [page, user] = await Promise.all([
    searchCraftsmenPage(
      {
        trade,
        governorate: selectedGovernorate,
        q: query,
      },
      offset
    ),
    getCurrentUser(),
  ]);
  const excludeCraftsmanId =
    user?.role === "CRAFTSMAN" ? user.craftsmanProfile?.id : undefined;

  return {
    ...page,
    craftsmen: page.craftsmen.filter(
      (craftsman) => craftsman.id !== excludeCraftsmanId
    ),
  };
}

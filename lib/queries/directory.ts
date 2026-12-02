import { cacheLife, cacheTag } from "next/cache";
import {
  findApprovedCraftsmanById,
  findApprovedCraftsmen,
  findCraftsmanDirectoryProfileByUserId,
  findCraftsmanWorkGallery,
  findTrustedCraftsmen,
  isValidCraftsmanProfileId,
  type CraftsmanDirectoryFilters,
  type CraftsmanWorkGallery,
} from "@/lib/repositories/craftsman.repo";
import {
  findUserReviewForCraftsman,
  findVisibleReviewsByCraftsmanId,
} from "@/lib/repositories/review.repo";
import type {
  Craftsman,
  CraftsmanDirectoryEntry,
} from "@/types/craftsman";
import type { Review, ReviewDraft } from "@/types/review";

export const PUBLIC_CRAFTSMEN_CACHE_TAG = "public-craftsmen";
export const CRAFTSMEN_PAGE_SIZE = 12;

export type CraftsmenDirectoryPage = {
  craftsmen: CraftsmanDirectoryEntry[];
  nextOffset: number | null;
};

export function craftsmanProfileCacheTag(id: string): string {
  return `public-craftsman-profile-${id}`;
}

export function craftsmanReviewsCacheTag(id: string): string {
  return `public-craftsman-reviews-${id}`;
}

/**
 * Returns top-rated approved craftsmen for the homepage showcase.
 */
export async function getTrustedCraftsmen(
  limit = 6
): Promise<CraftsmanDirectoryEntry[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(PUBLIC_CRAFTSMEN_CACHE_TAG);
  return findTrustedCraftsmen(limit);
}

/**
 * Returns one page of approved craftsmen and the offset for the next page.
 */
export async function searchCraftsmenPage(
  filters: CraftsmanDirectoryFilters = {},
  offset = 0
): Promise<CraftsmenDirectoryPage> {
  const normalizedFilters = {
    trade: filters.trade?.trim().toLowerCase() || undefined,
    governorate: filters.governorate?.trim().toLowerCase() || undefined,
  };
  const query = filters.q?.trim();
  const pagination = { skip: offset, take: CRAFTSMEN_PAGE_SIZE + 1 };
  const results = query
    ? await findApprovedCraftsmen(
        { ...normalizedFilters, q: query },
        pagination
      )
    : await getCachedApprovedCraftsmenPage(normalizedFilters, pagination);
  const hasMore = results.length > CRAFTSMEN_PAGE_SIZE;

  return {
    craftsmen: results.slice(0, CRAFTSMEN_PAGE_SIZE),
    nextOffset: hasMore ? offset + CRAFTSMEN_PAGE_SIZE : null,
  };
}

async function getCachedApprovedCraftsmenPage(
  filters: Pick<CraftsmanDirectoryFilters, "trade" | "governorate">,
  pagination: { skip: number; take: number }
): Promise<CraftsmanDirectoryEntry[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(PUBLIC_CRAFTSMEN_CACHE_TAG);
  return findApprovedCraftsmen(filters, pagination);
}

/**
 * Returns a single approved craftsman profile by ID, or null if not found.
 */
export async function getCraftsmanProfileById(
  id: string
): Promise<Craftsman | null> {
  if (!isValidCraftsmanProfileId(id)) {
    return null;
  }

  return getCachedCraftsmanProfile(id);
}

async function getCachedCraftsmanProfile(
  id: string
): Promise<Craftsman | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(craftsmanProfileCacheTag(id), craftsmanReviewsCacheTag(id));
  return findApprovedCraftsmanById(id);
}

/**
 * Returns a craftsman's directory profile for their authenticated owner page.
 */
export async function getCraftsmanProfileForOwner(
  userId: string
): Promise<Craftsman | null> {
  return findCraftsmanDirectoryProfileByUserId(userId);
}

/**
 * Returns visible reviews for a craftsman profile.
 */
export async function getCraftsmanReviews(
  craftsmanId: string
): Promise<Review[]> {
  if (!isValidCraftsmanProfileId(craftsmanId)) {
    return [];
  }

  return getCachedCraftsmanReviews(craftsmanId);
}

async function getCachedCraftsmanReviews(
  craftsmanId: string
): Promise<Review[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(craftsmanReviewsCacheTag(craftsmanId));
  return findVisibleReviewsByCraftsmanId(craftsmanId);
}

/**
 * Returns a user's review for a craftsman, including hidden reviews.
 */
export async function getUserReviewForCraftsman(
  userId: string,
  craftsmanId: string
): Promise<ReviewDraft | null> {
  return findUserReviewForCraftsman(userId, craftsmanId);
}

/**
 * Returns an approved craftsman's work photo gallery, or null if not found.
 */
export async function getCraftsmanWorkGallery(
  id: string
): Promise<CraftsmanWorkGallery | null> {
  if (!isValidCraftsmanProfileId(id)) {
    return null;
  }

  return getCachedCraftsmanWorkGallery(id);
}

async function getCachedCraftsmanWorkGallery(
  id: string
): Promise<CraftsmanWorkGallery | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(craftsmanProfileCacheTag(id));
  return findCraftsmanWorkGallery(id);
}

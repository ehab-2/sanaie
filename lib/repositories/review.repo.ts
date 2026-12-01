import { prisma } from "@/lib/prisma";
import type { Review, ReviewDraft, ReviewRating } from "@/types/review";

function clampRating(rating: number): ReviewRating {
  if (rating <= 1) return 1;
  if (rating === 2) return 2;
  if (rating === 3) return 3;
  if (rating === 4) return 4;
  return 5;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Lists visible reviews for a craftsman, newest first.
 */
export async function findVisibleReviewsByCraftsmanId(
  craftsmanId: string
): Promise<Review[]> {
  if (!UUID_REGEX.test(craftsmanId)) {
    return [];
  }

  const reviews = await prisma.review.findMany({
    where: {
      craftsmanId,
      isHidden: false,
    },
    orderBy: { createdAt: "desc" },
    include: {
      user: {
        select: { name: true },
      },
    },
  });

  return reviews.map((review) => ({
    id: review.id,
    craftsmanId: review.craftsmanId,
    reviewerName: review.user.name,
    rating: clampRating(review.rating),
    comment: review.comment,
    createdAt: review.createdAt.toISOString().slice(0, 10),
  }));
}

export async function findUserReviewForCraftsman(
  userId: string,
  craftsmanId: string
): Promise<ReviewDraft | null> {
  const review = await prisma.review.findUnique({
    where: {
      userId_craftsmanId: { userId, craftsmanId },
    },
    select: { rating: true, comment: true },
  });

  return review
    ? { rating: clampRating(review.rating), comment: review.comment }
    : null;
}

/**
 * Creates or updates a user's single review for a craftsman.
 */
export async function upsertReview(input: {
  userId: string;
  craftsmanId: string;
  rating: number;
  comment: string;
}) {
  return prisma.review.upsert({
    where: {
      userId_craftsmanId: {
        userId: input.userId,
        craftsmanId: input.craftsmanId,
      },
    },
    update: {
      rating: input.rating,
      comment: input.comment,
      isHidden: false,
    },
    create: {
      userId: input.userId,
      craftsmanId: input.craftsmanId,
      rating: input.rating,
      comment: input.comment,
    },
  });
}

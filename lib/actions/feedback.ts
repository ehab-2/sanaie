"use server";

import { revalidatePath, updateTag } from "next/cache";
import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import {
  craftsmanProfileCacheTag,
  craftsmanReviewsCacheTag,
  PUBLIC_CRAFTSMEN_CACHE_TAG,
} from "@/lib/queries/directory";
import { createComplaint } from "@/lib/repositories/complaint.repo";
import { upsertReview } from "@/lib/repositories/review.repo";
import {
  validateComplaintInput,
  validateReviewInput,
  type ComplaintFieldErrors,
  type ReviewFieldErrors,
} from "@/lib/validators/feedback";
import type { ComplaintReason } from "@/types/complaint";

export type ReviewActionState = {
  ok?: boolean;
  error?: string;
  message?: string;
  fieldErrors?: ReviewFieldErrors;
};

export type ComplaintActionState = {
  ok?: boolean;
  error?: string;
  message?: string;
  fieldErrors?: ComplaintFieldErrors;
};

function getStringField(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

async function ensureTargetCraftsman(craftsmanId: string, currentUserId: string) {
  const craftsman = await prisma.craftsmanProfile.findUnique({
    where: { id: craftsmanId },
    select: { id: true, userId: true, status: true },
  });

  if (!craftsman || craftsman.status !== "APPROVED") {
    return { error: "Craftsman profile not found." };
  }

  if (craftsman.userId === currentUserId) {
    return { error: "You cannot submit feedback on your own profile." };
  }

  return { craftsman };
}

export async function submitReview(
  craftsmanId: string,
  _prevState: ReviewActionState,
  formData: FormData
): Promise<ReviewActionState> {
  const user = await requireUser("/login");
  const target = await ensureTargetCraftsman(craftsmanId, user.id);
  if (target.error) {
    return { error: target.error };
  }

  const rawRating = getStringField(formData, "rating");
  const parsedRating = rawRating ? Number(rawRating) : null;
  const comment = getStringField(formData, "review");

  const { data, fieldErrors } = validateReviewInput({
    rating: Number.isFinite(parsedRating) ? parsedRating : null,
    comment,
  });

  if (!data || Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  await upsertReview({
    userId: user.id,
    craftsmanId,
    rating: data.rating,
    comment: data.comment,
  });

  updateTag(PUBLIC_CRAFTSMEN_CACHE_TAG);
  updateTag(craftsmanProfileCacheTag(craftsmanId));
  updateTag(craftsmanReviewsCacheTag(craftsmanId));
  revalidatePath(`/craftspeople/craftsman/${craftsmanId}`);
  revalidatePath("/craftspeople");
  revalidatePath("/");

  return {
    ok: true,
    message: "Your review has been saved.",
  };
}

export async function submitComplaint(
  craftsmanId: string,
  _prevState: ComplaintActionState,
  formData: FormData
): Promise<ComplaintActionState> {
  const user = await requireUser("/login");
  const target = await ensureTargetCraftsman(craftsmanId, user.id);
  if (target.error) {
    return { error: target.error };
  }

  const reason = getStringField(formData, "reason") as ComplaintReason | "";
  const details = getStringField(formData, "details");

  const { data, fieldErrors } = validateComplaintInput({
    reason: reason || null,
    details,
  });

  if (!data || Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  await createComplaint({
    userId: user.id,
    craftsmanId,
    reason: data.reason,
    details: data.details,
  });

  revalidatePath("/dashboard/complaints");

  return {
    ok: true,
    message: "Your complaint has been submitted for review.",
  };
}

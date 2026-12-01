"use server";

import { revalidatePath, updateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth/session";
import {
  craftsmanProfileCacheTag,
  craftsmanReviewsCacheTag,
  PUBLIC_CRAFTSMEN_CACHE_TAG,
} from "@/lib/queries/directory";
import { resolveComplaintTransaction } from "@/lib/repositories/complaint.repo";
import {
  approveCraftsmanApplication,
  rejectCraftsmanApplication,
  updateCraftsmanStatus,
} from "@/lib/repositories/craftsman.repo";
import type { ComplaintResolutionAction } from "@/types/complaint";

export type AdminActionResult = {
  ok: boolean;
  error?: string;
};

export async function approveApplicationAction(
  craftsmanId: string
): Promise<AdminActionResult> {
  await requireAdmin();
  await approveCraftsmanApplication(craftsmanId);

  updateTag(PUBLIC_CRAFTSMEN_CACHE_TAG);
  updateTag(craftsmanProfileCacheTag(craftsmanId));
  revalidatePath("/dashboard/applications");
  revalidatePath("/dashboard/craftsmen");
  revalidatePath("/craftspeople");
  revalidatePath("/");

  return { ok: true };
}

export async function rejectApplicationAction(
  craftsmanId: string
): Promise<AdminActionResult> {
  await requireAdmin();
  await rejectCraftsmanApplication(craftsmanId);

  revalidatePath("/dashboard/applications");

  return { ok: true };
}

export async function toggleCraftsmanSuspensionAction(
  craftsmanId: string,
  nextStatus: "APPROVED" | "SUSPENDED"
): Promise<AdminActionResult> {
  await requireAdmin();
  await updateCraftsmanStatus(craftsmanId, nextStatus);

  updateTag(PUBLIC_CRAFTSMEN_CACHE_TAG);
  updateTag(craftsmanProfileCacheTag(craftsmanId));
  revalidatePath("/dashboard/craftsmen");
  revalidatePath("/craftspeople");
  revalidatePath(`/craftspeople/craftsman/${craftsmanId}`);
  revalidatePath("/");

  return { ok: true };
}

export async function resolveComplaintAction(
  complaintId: string,
  action: ComplaintResolutionAction
): Promise<AdminActionResult> {
  await requireAdmin();
  const complaint = await resolveComplaintTransaction(complaintId, action);

  if (action !== "dismiss") {
    updateTag(PUBLIC_CRAFTSMEN_CACHE_TAG);
    updateTag(craftsmanProfileCacheTag(complaint.craftsmanId));
    if (action === "hide-review") {
      updateTag(craftsmanReviewsCacheTag(complaint.craftsmanId));
    }
  }

  revalidatePath("/dashboard/complaints");
  revalidatePath("/dashboard/craftsmen");
  revalidatePath(`/craftspeople/craftsman/${complaint.craftsmanId}`);
  revalidatePath("/craftspeople");
  revalidatePath("/");

  return { ok: true };
}

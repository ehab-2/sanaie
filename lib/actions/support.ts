"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/session";
import {
  createSupportRequest,
  updateSupportRequestStatus,
} from "@/lib/repositories/support.repo";
import { validateSupportRequest } from "@/lib/validators/support";
import type { SupportRequestStatus } from "@/types/support";
import type { SupportFieldErrors } from "@/lib/validators/support";

export type SupportFormState = {
  error?: string;
  message?: string;
  fieldErrors?: SupportFieldErrors;
};

export type SupportAdminActionResult = {
  ok: boolean;
  error?: string;
};

function getStringField(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export async function submitSupportRequest(
  _previousState: SupportFormState,
  formData: FormData,
): Promise<SupportFormState> {
  const validation = validateSupportRequest({
    name: getStringField(formData, "name"),
    email: getStringField(formData, "email").toLowerCase(),
    message: getStringField(formData, "message"),
  });

  if (!validation.data) {
    return { fieldErrors: validation.fieldErrors };
  }

  await createSupportRequest(validation.data);
  revalidatePath("/dashboard/support");

  return {
    message: "Your support request has been submitted. Our team will review it.",
  };
}

export async function setSupportRequestStatusAction(
  id: string,
  status: SupportRequestStatus,
): Promise<SupportAdminActionResult> {
  await requireAdmin();

  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      id,
    ) ||
    (status !== "open" && status !== "resolved")
  ) {
    return { ok: false, error: "Invalid support request." };
  }

  await updateSupportRequestStatus(id, status === "open" ? "OPEN" : "RESOLVED");
  revalidatePath("/dashboard/support");

  return { ok: true };
}

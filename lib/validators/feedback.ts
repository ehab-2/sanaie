import { z } from "zod";
import type { ComplaintReason } from "@/types/complaint";

export const complaintReasonValues = [
  "work-quality",
  "communication",
  "professional-conduct",
  "safety",
  "other",
] as const satisfies readonly ComplaintReason[];

export type ReviewFieldErrors = {
  rating?: string;
  comment?: string;
};

export type ComplaintFieldErrors = {
  reason?: string;
  details?: string;
};

export const reviewSchema = z.object({
  rating: z
    .number({ message: "Please select a rating." })
    .int("Rating must be a whole number.")
    .min(1, "Please select a rating between 1 and 5.")
    .max(5, "Please select a rating between 1 and 5."),
  comment: z
    .string()
    .trim()
    .max(2000, "Review must be 2000 characters or fewer.")
    .optional()
    .default(""),
});

export const complaintSchema = z.object({
  reason: z.enum(complaintReasonValues, {
    message: "Please select a reason.",
  }),
  details: z
    .string()
    .trim()
    .min(20, "Please provide at least 20 characters of detail.")
    .max(2000, "Details must be 2000 characters or fewer."),
});

export type ReviewInput = z.infer<typeof reviewSchema>;
export type ComplaintInput = z.infer<typeof complaintSchema>;

export function validateReviewInput(values: {
  rating: number | null;
  comment: string;
}): { data?: ReviewInput; fieldErrors: ReviewFieldErrors } {
  const result = reviewSchema.safeParse({
    rating: values.rating ?? undefined,
    comment: values.comment,
  });

  if (result.success) {
    return { data: result.data, fieldErrors: {} };
  }

  const fieldErrors: ReviewFieldErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as keyof ReviewFieldErrors | undefined;
    if (field && !fieldErrors[field]) {
      fieldErrors[field] = issue.message;
    }
  }
  return { fieldErrors };
}

export function validateComplaintInput(values: {
  reason: ComplaintReason | null;
  details: string;
}): { data?: ComplaintInput; fieldErrors: ComplaintFieldErrors } {
  const result = complaintSchema.safeParse({
    reason: values.reason ?? undefined,
    details: values.details,
  });

  if (result.success) {
    return { data: result.data, fieldErrors: {} };
  }

  const fieldErrors: ComplaintFieldErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as keyof ComplaintFieldErrors | undefined;
    if (field && !fieldErrors[field]) {
      fieldErrors[field] = issue.message;
    }
  }
  return { fieldErrors };
}

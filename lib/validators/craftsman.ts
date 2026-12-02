import { z } from "zod";
import { governorate } from "@/data/governorates";
import { trades } from "@/data/trades";

export const MAX_WORK_PHOTOS = 6;
export const MAX_WORK_PHOTO_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
export const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

const tradeSlugs = trades.map((item) => item.slug);
const governorateSlugs = governorate.map((item) => item.slug);

export type JoinFieldErrors = {
  trade?: string;
  governorate?: string;
  whatsapp?: string;
  publicWhatsAppConsent?: string;
  yearsExp?: string;
  bio?: string;
  photos?: string;
};

export type CraftsmanProfileFieldErrors = JoinFieldErrors & {
  name?: string;
};

export const workPhotoSchema = z
  .custom<File>((value) => typeof File !== "undefined" && value instanceof File, {
    message: "Invalid photo file.",
  })
  .refine(
    (file) =>
      ACCEPTED_IMAGE_TYPES.includes(
        file.type as (typeof ACCEPTED_IMAGE_TYPES)[number]
      ),
    "Photos must be JPG, PNG, or WebP images."
  )
  .refine(
    (file) => file.size <= MAX_WORK_PHOTO_SIZE_BYTES,
    "Each photo must be 5MB or smaller."
  );

const craftsmanApplicationFieldsSchema = z.object({
  trade: z
    .string()
    .trim()
    .min(1, "Please select a trade.")
    .refine((val) => tradeSlugs.includes(val), "Please select a valid trade."),
  governorate: z
    .string()
    .trim()
    .min(1, "Please select a governorate.")
    .refine(
      (val) => governorateSlugs.includes(val),
      "Please select a valid governorate."
    ),
  whatsapp: z
    .string()
    .trim()
    .transform((val) => val.replace(/[\s\-+]/g, ""))
    .pipe(
      z
        .string()
        .min(1, "WhatsApp number is required.")
        .regex(
          /^\d{10,15}$/,
          "Enter a valid WhatsApp number with country code (10–15 digits, e.g. 201001234567)."
        )
    ),
  yearsExp: z
    .string()
    .trim()
    .min(1, "Years of experience is required.")
    .refine((val) => /^\d+$/.test(val), "Enter a whole number of years.")
    .transform((val) => Number(val))
    .pipe(
      z
        .number()
        .int()
        .min(0, "Years of experience cannot be negative.")
        .max(70, "Years of experience must be 70 or less.")
    ),
  bio: z
    .string()
    .trim()
    .min(20, "Please write at least 20 characters about your work.")
    .max(1000, "Description must be 1000 characters or fewer."),
  photos: z
    .array(workPhotoSchema)
    .max(MAX_WORK_PHOTOS, `You can upload up to ${MAX_WORK_PHOTOS} work photos.`)
    .optional()
    .default([]),
});

export const joinApplicationSchema =
  craftsmanApplicationFieldsSchema.extend({
    publicWhatsAppConsent: z
      .boolean()
      .refine(
        (consented) => consented,
        "You must consent to displaying your WhatsApp number publicly."
      ),
  });

export const craftsmanProfileUpdateSchema =
  craftsmanApplicationFieldsSchema.extend({
    name: z
      .string()
      .trim()
      .min(2, "Name must be at least 2 characters.")
      .max(100, "Name must be 100 characters or fewer."),
  });

export type JoinApplicationInput = z.infer<typeof joinApplicationSchema>;
export type CraftsmanProfileUpdateInput = z.infer<
  typeof craftsmanProfileUpdateSchema
>;

export function validateJoinApplicationInput(values: {
  trade: string;
  governorate: string;
  whatsapp: string;
  publicWhatsAppConsent: boolean;
  yearsExp: string;
  bio: string;
  photos?: File[];
}): { data?: JoinApplicationInput; fieldErrors: JoinFieldErrors } {
  const result = joinApplicationSchema.safeParse(values);

  if (result.success) {
    return { data: result.data, fieldErrors: {} };
  }

  const fieldErrors: JoinFieldErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as keyof JoinFieldErrors | undefined;
    if (field && !fieldErrors[field]) {
      fieldErrors[field] = issue.message;
    }
  }
  return { fieldErrors };
}

export function validateCraftsmanProfileUpdateInput(
  values: {
    name: string;
    trade: string;
    governorate: string;
    whatsapp: string;
    yearsExp: string;
    bio: string;
    photos?: File[];
  }
): {
  data?: CraftsmanProfileUpdateInput;
  fieldErrors: CraftsmanProfileFieldErrors;
} {
  const result = craftsmanProfileUpdateSchema.safeParse(values);

  if (result.success) {
    return { data: result.data, fieldErrors: {} };
  }

  const fieldErrors: CraftsmanProfileFieldErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as keyof CraftsmanProfileFieldErrors | undefined;
    if (field && !fieldErrors[field]) {
      fieldErrors[field] = issue.message;
    }
  }
  return { fieldErrors };
}

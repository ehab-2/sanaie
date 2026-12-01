import { z } from "zod";

export type SupportFieldErrors = {
  name?: string;
  email?: string;
  message?: string;
};

const supportRequestSchema = z.object({
  name: z
    .string()
    .trim()
    .max(100, "Name must be 100 characters or fewer.")
    .optional()
    .default(""),
  email: z
    .string()
    .trim()
    .min(1, "Email address is required.")
    .max(254, "Email address must be 254 characters or fewer.")
    .pipe(z.email("Please enter a valid email address.")),
  message: z
    .string()
    .trim()
    .min(20, "Please provide at least 20 characters.")
    .max(2000, "Message must be 2000 characters or fewer."),
});

export type SupportRequestInput = z.infer<typeof supportRequestSchema>;

export function validateSupportRequest(values: {
  name: string;
  email: string;
  message: string;
}): { data?: SupportRequestInput; fieldErrors: SupportFieldErrors } {
  const result = supportRequestSchema.safeParse(values);

  if (result.success) {
    return { data: result.data, fieldErrors: {} };
  }

  const fieldErrors: SupportFieldErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as keyof SupportFieldErrors | undefined;
    if (field && !fieldErrors[field]) {
      fieldErrors[field] = issue.message;
    }
  }

  return { fieldErrors };
}

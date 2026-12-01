import { z } from "zod";

export type AuthFieldErrors = {
  name?: string;
  email?: string;
  password?: string;
};

const emailSchema = z
  .string()
  .trim()
  .min(1, "Email address is required.")
  .pipe(z.email("Please enter a valid email address."));

const passwordSchema = z
  .string()
  .min(1, "Password is required.")
  .min(6, "Password must be at least 6 characters.");

export const loginSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
});

export const signUpSchema = loginSchema.extend({
  name: z
    .string()
    .trim()
    .min(1, "Full name is required.")
    .min(2, "Full name must be at least 2 characters."),
});

export function validateAuthInput(
  mode: "login" | "signup",
  values: { name?: string; email: string; password: string }
): AuthFieldErrors {
  const schema = mode === "signup" ? signUpSchema : loginSchema;
  const result = schema.safeParse(values);

  if (result.success) {
    return {};
  }

  const errors: AuthFieldErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as keyof AuthFieldErrors | undefined;
    if (field && !errors[field]) {
      errors[field] = issue.message;
    }
  }
  return errors;
}

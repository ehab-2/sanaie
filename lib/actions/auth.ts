"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import {
  findUserById,
  userExistsByEmail,
} from "@/lib/repositories/user.repo";
import { createClient } from "@/lib/supabase/server";
import { syncUserRecord } from "@/lib/supabase/sync-user";
import {
  validateAuthInput,
  type AuthFieldErrors,
} from "@/lib/validators/auth";

export type AuthActionState = {
  error?: string;
  message?: string;
  fieldErrors?: AuthFieldErrors;
  supportRequired?: boolean;
  redirectTo?: string;
};

function getStringField(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

async function getDuplicateSignUpState(
  email: string,
): Promise<AuthActionState> {
  const accountExistsInApp = await userExistsByEmail(email);

  return accountExistsInApp
    ? { error: "This account already exists. Try logging in." }
    : {
        error:
          "This account exists but is no longer available. Please contact support.",
        supportRequired: true,
      };
}

export async function signUp(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const name = getStringField(formData, "name");
  const email = getStringField(formData, "email").toLowerCase();
  const password = getStringField(formData, "password");
  const returnTo = getStringField(formData, "returnTo");

  const fieldErrors = validateAuthInput("signup", { name, email, password });
  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  const origin = (await headers()).get("origin");
  if (!origin) {
    return {
      error: "Could not start email confirmation. Please try again.",
    };
  }
  const emailRedirectTo = new URL("/auth/callback", origin);
  emailRedirectTo.searchParams.set(
    "next",
    returnTo === "/join" ? "/join" : "/"
  );

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: emailRedirectTo.toString(),
      data: { name },
    },
  });

  if (error) {
    if (error.code === "user_already_exists" || error.code === "email_exists") {
      return getDuplicateSignUpState(email);
    }

    return { error: error.message };
  }

  if (data.user?.identities?.length === 0) {
    return getDuplicateSignUpState(email);
  }

  if (data.user) {
    await syncUserRecord(data.user, name);
  }

  if (!data.session) {
    return {
      message: "Account created. Check your email to confirm your address before logging in.",
    };
  }

  revalidatePath("/", "layout");
  return { redirectTo: returnTo === "/join" ? "/join" : "/" };
}

export async function login(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const email = getStringField(formData, "email").toLowerCase();
  const password = getStringField(formData, "password");

  const fieldErrors = validateAuthInput("login", { email, password });
  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    if (error.code === "email_not_confirmed") {
      return {
        error:
          "Please confirm your email before logging in. Check your inbox for the confirmation link.",
      };
    }

    if (error.code === "invalid_credentials") {
      const accountExists = await userExistsByEmail(email);
      return {
        error: accountExists
          ? "Incorrect password. Please try again."
          : "No account exists with this email address.",
      };
    }

    return { error: error.message };
  }

  const dbUser = data.user ? await findUserById(data.user.id) : null;
  if (!dbUser) {
    const { error: signOutError } = await supabase.auth.signOut();
    return {
      error: signOutError
        ? "This account is no longer available, and its session could not be cleared. Please contact support."
        : "This account is no longer available. Please contact support.",
    };
  }

  revalidatePath("/", "layout");
  return { redirectTo: dbUser.role === "ADMIN" ? "/dashboard" : "/" };
}

export async function logout(): Promise<{ ok: boolean; error?: string }> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();
  if (error) {
    return { ok: false, error: "Could not sign out. Please try again." };
  }

  revalidatePath("/", "layout");
  return { ok: true };
}

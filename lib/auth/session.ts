import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  findUserById,
  type CurrentUser,
} from "@/lib/repositories/user.repo";

/**
 * Returns the authenticated Prisma User (with craftsman profile status) for
 * the current request, or null if not signed in. Memoized per-request.
 */
export const getCurrentUser = cache(
  async (): Promise<CurrentUser | null> => {
    const supabase = await createClient();
    const {
      data: { user: authUser },
    } = await supabase.auth.getUser();

    if (!authUser) {
      return null;
    }

    return findUserById(authUser.id);
  }
);

/**
 * Ensures a user is signed in, redirecting otherwise.
 */
export async function requireUser(redirectTo = "/login"): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect(redirectTo);
  }
  return user;
}

/**
 * Ensures the signed-in user has the ADMIN role, redirecting otherwise.
 */
export async function requireAdmin(redirectTo = "/"): Promise<CurrentUser> {
  const user = await requireUser("/login");
  if (user.role !== "ADMIN") {
    redirect(redirectTo);
  }
  return user;
}

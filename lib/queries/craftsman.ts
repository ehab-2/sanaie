import { getCurrentUser } from "@/lib/auth/session";
import { findCraftsmanProfileByUserId } from "@/lib/repositories/craftsman.repo";

/**
 * Returns the signed-in user's craftsman profile (if any), or null.
 */
export async function getMyCraftsmanProfile() {
  const user = await getCurrentUser();
  if (!user) return null;

  return findCraftsmanProfileByUserId(user.id);
}

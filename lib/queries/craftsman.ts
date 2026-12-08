import { getCurrentUser } from "@/lib/auth/session";
import {
  findResolvedComplaintsForCraftsman,
  type CraftsmanSuspensionComplaints,
} from "@/lib/repositories/complaint.repo";
import { findCraftsmanProfileByUserId } from "@/lib/repositories/craftsman.repo";

/**
 * Returns the signed-in user's craftsman profile (if any), or null.
 */
export async function getMyCraftsmanProfile() {
  const user = await getCurrentUser();
  if (!user) return null;

  return findCraftsmanProfileByUserId(user.id);
}

/**
 * Returns up to 4 resolved customer complaints against the signed-in craftsman.
 */
export async function getMySuspensionComplaints(
  craftsmanId: string
): Promise<CraftsmanSuspensionComplaints> {
  return findResolvedComplaintsForCraftsman(craftsmanId, 4);
}

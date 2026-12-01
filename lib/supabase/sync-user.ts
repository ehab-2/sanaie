import type { User as SupabaseUser } from "@supabase/supabase-js";
import { upsertUserFromAuth } from "@/lib/repositories/user.repo";

/**
 * Ensures a Supabase Auth user has a corresponding Prisma User record.
 */
export async function syncUserRecord(
  user: SupabaseUser,
  explicitName?: string
) {
  const email = user.email;
  if (!email) return null;

  const trimmedExplicit = explicitName?.trim();
  const metadataName =
    typeof user.user_metadata?.name === "string"
      ? user.user_metadata.name.trim()
      : "";
  const name = trimmedExplicit || metadataName || email.split("@")[0];

  return upsertUserFromAuth({
    id: user.id,
    email,
    name,
    updateName: Boolean(trimmedExplicit),
  });
}

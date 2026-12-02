import { createHash } from "node:crypto";
import { prisma } from "@/lib/prisma";

const WINDOW_MS = 60_000;
const REQUEST_LIMITS = {
  directory: 30,
  profile: 60,
} as const;

let lastCleanupAt = 0;

export async function rateLimitPublicRequest(
  scope: keyof typeof REQUEST_LIMITS,
  requestHeaders: Headers
): Promise<{ allowed: boolean; retryAfterSeconds: number }> {
  const clientAddress =
    requestHeaders.get("x-real-ip")?.trim() ||
    requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim();

  if (!clientAddress) {
    throw new Error("Could not determine the client IP for rate limiting.");
  }

  const nowMs = Date.now();
  const now = new Date(nowMs);
  const resetAt = new Date(
    Math.floor(nowMs / WINDOW_MS) * WINDOW_MS + WINDOW_MS
  );
  const addressHash = createHash("sha256").update(clientAddress).digest("hex");
  const key = `${scope}:${addressHash}`;

  const rows = await prisma.$queryRaw<
    { count: number; resetAt: Date }[]
  >`
    INSERT INTO "PublicRequestRateLimit" ("key", "count", "resetAt")
    VALUES (${key}, 1, ${resetAt})
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE
        WHEN "PublicRequestRateLimit"."resetAt" <= ${now} THEN 1
        ELSE "PublicRequestRateLimit"."count" + 1
      END,
      "resetAt" = CASE
        WHEN "PublicRequestRateLimit"."resetAt" <= ${now} THEN ${resetAt}
        ELSE "PublicRequestRateLimit"."resetAt"
      END
    RETURNING "count", "resetAt"
  `;
  const bucket = rows[0];
  if (!bucket) {
    throw new Error("Could not update the public request rate limit.");
  }

  if (nowMs - lastCleanupAt >= WINDOW_MS) {
    lastCleanupAt = nowMs;
    await prisma.publicRequestRateLimit.deleteMany({
      where: { resetAt: { lt: now } },
    });
  }

  return {
    allowed: bucket.count <= REQUEST_LIMITS[scope],
    retryAfterSeconds: Math.max(
      1,
      Math.ceil((bucket.resetAt.getTime() - nowMs) / 1000)
    ),
  };
}

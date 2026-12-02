CREATE TABLE "PublicRequestRateLimit" (
    "key" TEXT NOT NULL,
    "count" INTEGER NOT NULL,
    "resetAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PublicRequestRateLimit_pkey" PRIMARY KEY ("key")
);

CREATE INDEX "PublicRequestRateLimit_resetAt_idx"
    ON "PublicRequestRateLimit"("resetAt");

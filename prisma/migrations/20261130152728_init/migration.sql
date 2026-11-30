-- CreateEnum
CREATE TYPE "Role" AS ENUM ('USER', 'CRAFTSMAN', 'ADMIN');

-- CreateEnum
CREATE TYPE "ProfileStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED');

-- CreateEnum
CREATE TYPE "ComplaintStatus" AS ENUM ('OPEN', 'RESOLVED', 'DISMISSED');

-- CreateTable
CREATE TABLE "User" (
    "id" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'USER',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CraftsmanProfile" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "trade" TEXT NOT NULL,
    "governorate" TEXT NOT NULL,
    "bio" TEXT NOT NULL,
    "yearsExp" INTEGER NOT NULL,
    "phone" TEXT NOT NULL,
    "whatsapp" TEXT NOT NULL,
    "avatarUrl" TEXT,
    "status" "ProfileStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CraftsmanProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Review" (
    "id" UUID NOT NULL,
    "rating" INTEGER NOT NULL,
    "comment" TEXT NOT NULL,
    "isHidden" BOOLEAN NOT NULL DEFAULT false,
    "userId" UUID NOT NULL,
    "craftsmanId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Review_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Complaint" (
    "id" UUID NOT NULL,
    "reason" TEXT NOT NULL,
    "details" TEXT NOT NULL,
    "status" "ComplaintStatus" NOT NULL DEFAULT 'OPEN',
    "userId" UUID NOT NULL,
    "craftsmanId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Complaint_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CraftsmanPhoto" (
    "id" UUID NOT NULL,
    "craftsmanId" UUID NOT NULL,
    "url" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CraftsmanPhoto_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "CraftsmanProfile_userId_key" ON "CraftsmanProfile"("userId");

-- CreateIndex
CREATE INDEX "CraftsmanProfile_trade_idx" ON "CraftsmanProfile"("trade");

-- CreateIndex
CREATE INDEX "CraftsmanProfile_governorate_idx" ON "CraftsmanProfile"("governorate");

-- CreateIndex
CREATE INDEX "CraftsmanProfile_status_idx" ON "CraftsmanProfile"("status");

-- CreateIndex
CREATE INDEX "Review_craftsmanId_idx" ON "Review"("craftsmanId");

-- CreateIndex
CREATE UNIQUE INDEX "Review_userId_craftsmanId_key" ON "Review"("userId", "craftsmanId");

-- CreateIndex
CREATE INDEX "Complaint_status_idx" ON "Complaint"("status");

-- CreateIndex
CREATE INDEX "Complaint_craftsmanId_idx" ON "Complaint"("craftsmanId");

-- CreateIndex
CREATE INDEX "CraftsmanPhoto_craftsmanId_idx" ON "CraftsmanPhoto"("craftsmanId");

-- AddForeignKey
ALTER TABLE "CraftsmanProfile" ADD CONSTRAINT "CraftsmanProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Review" ADD CONSTRAINT "Review_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Review" ADD CONSTRAINT "Review_craftsmanId_fkey" FOREIGN KEY ("craftsmanId") REFERENCES "CraftsmanProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Complaint" ADD CONSTRAINT "Complaint_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Complaint" ADD CONSTRAINT "Complaint_craftsmanId_fkey" FOREIGN KEY ("craftsmanId") REFERENCES "CraftsmanProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CraftsmanPhoto" ADD CONSTRAINT "CraftsmanPhoto_craftsmanId_fkey" FOREIGN KEY ("craftsmanId") REFERENCES "CraftsmanProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

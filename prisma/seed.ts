import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../lib/generated/prisma/client";
import { applications } from "./seed-data/applications";
import { complaints } from "./seed-data/complaints";
import { craftsmen } from "./seed-data/craftsmen";
import { governorate as governoratesList } from "../data/governorates";
import { reviews } from "./seed-data/reviews";
import { trades as tradesList } from "../data/trades";

const connectionString =
  process.env.DATABASE_URL ?? process.env.DIRECT_URL ?? "";

if (!connectionString) {
  throw new Error("DATABASE_URL or DIRECT_URL must be set to run the seed.");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

function seedUuid(group: number, index: number): string {
  const g = group.toString(16).padStart(4, "0");
  const i = index.toString(16).padStart(12, "0");
  return `00000000-0000-4000-${g}-${i}`;
}

function slugifyEmailPart(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function toTradeSlug(tradeLabelOrSlug: string): string {
  const lower = tradeLabelOrSlug.trim().toLowerCase();
  return (
    tradesList.find(
      (item) => item.slug === lower || item.label.toLowerCase() === lower
    )?.slug ?? lower
  );
}

function toGovernorateSlug(govLabelOrSlug: string): string {
  const lower = govLabelOrSlug.trim().toLowerCase();
  return (
    governoratesList.find(
      (item) => item.slug === lower || item.label.toLowerCase() === lower
    )?.slug ?? lower
  );
}

function mapComplaintReason(type: string): string {
  const lower = type.toLowerCase();
  if (lower.includes("workmanship") || lower.includes("overcharging")) {
    return "work-quality";
  }
  if (lower.includes("no-show") || lower.includes("communication")) {
    return "communication";
  }
  if (lower.includes("unprofessional")) {
    return "professional-conduct";
  }
  if (lower.includes("safety")) {
    return "safety";
  }
  return "other";
}

async function main() {
  console.log("Seeding database...");

  const mockCraftsmanIdToProfileId = new Map<string, string>();
  const craftsmanNameToProfileId = new Map<string, string>();

  // 1. Seed approved/suspended craftsmen
  for (let i = 0; i < craftsmen.length; i++) {
    const item = craftsmen[i];
    const userId = seedUuid(1, i + 1);
    const profileId = seedUuid(2, i + 1);
    const email = `craftsman-${slugifyEmailPart(item.id)}-${slugifyEmailPart(item.name)}@seed.craftsmen.local`;

    await prisma.user.upsert({
      where: { id: userId },
      update: { name: item.name, email, role: "CRAFTSMAN" },
      create: { id: userId, name: item.name, email, role: "CRAFTSMAN" },
    });

    await prisma.craftsmanProfile.upsert({
      where: { userId },
      update: {
        trade: toTradeSlug(item.trade),
        governorate: toGovernorateSlug(item.governorate),
        bio: item.about,
        yearsExp: item.experience,
        phone: item.phone,
        whatsapp: item.whatsapp,
        avatarUrl: item.avatarUrl ?? null,
        status: item.status === "suspended" ? "SUSPENDED" : "APPROVED",
      },
      create: {
        id: profileId,
        userId,
        trade: toTradeSlug(item.trade),
        governorate: toGovernorateSlug(item.governorate),
        bio: item.about,
        yearsExp: item.experience,
        phone: item.phone,
        whatsapp: item.whatsapp,
        avatarUrl: item.avatarUrl ?? null,
        status: item.status === "suspended" ? "SUSPENDED" : "APPROVED",
      },
    });

    const profile = await prisma.craftsmanProfile.findUniqueOrThrow({
      where: { userId },
      select: { id: true },
    });

    await prisma.craftsmanPhoto.deleteMany({
      where: { craftsmanId: profile.id },
    });

    const photos = item.selectedWork ?? [];
    if (photos.length > 0) {
      await prisma.craftsmanPhoto.createMany({
        data: photos.map((url) => ({
          craftsmanId: profile.id,
          url,
        })),
      });
    }

    mockCraftsmanIdToProfileId.set(item.id, profile.id);
    craftsmanNameToProfileId.set(item.name.toLowerCase(), profile.id);
  }

  // 2. Seed pending craftsman applications
  for (let i = 0; i < applications.length; i++) {
    const app = applications[i];
    const userId = seedUuid(3, i + 1);
    const profileId = seedUuid(4, i + 1);
    const email = `applicant-${slugifyEmailPart(app.id)}@seed.craftsmen.local`;
    const cleanWhatsapp = app.phone.replace(/[\s\-+]/g, "");

    await prisma.user.upsert({
      where: { id: userId },
      update: { name: app.name, email, role: "USER" },
      create: { id: userId, name: app.name, email, role: "USER" },
    });

    await prisma.craftsmanProfile.upsert({
      where: { userId },
      update: {
        trade: toTradeSlug(app.trade),
        governorate: toGovernorateSlug(app.governorate),
        bio: app.about,
        yearsExp: app.experienceYears,
        phone: app.phone,
        whatsapp: cleanWhatsapp,
        status: "PENDING",
      },
      create: {
        id: profileId,
        userId,
        trade: toTradeSlug(app.trade),
        governorate: toGovernorateSlug(app.governorate),
        bio: app.about,
        yearsExp: app.experienceYears,
        phone: app.phone,
        whatsapp: cleanWhatsapp,
        status: "PENDING",
        createdAt: new Date(`${app.submittedAt}T12:00:00.000Z`),
      },
    });

    const profile = await prisma.craftsmanProfile.findUniqueOrThrow({
      where: { userId },
      select: { id: true },
    });

    await prisma.craftsmanPhoto.deleteMany({
      where: { craftsmanId: profile.id },
    });

    if (app.photos.length > 0) {
      await prisma.craftsmanPhoto.createMany({
        data: app.photos.map((url) => ({
          craftsmanId: profile.id,
          url,
        })),
      });
    }

    craftsmanNameToProfileId.set(app.name.toLowerCase(), profile.id);
  }

  // 3. Seed reviews
  const reviewerNameToUserId = new Map<string, string>();
  let reviewerCounter = 0;

  for (const review of reviews) {
    const craftsmanId = mockCraftsmanIdToProfileId.get(review.craftsmanId);
    if (!craftsmanId) continue;

    const normalizedName = review.reviewerName.trim().toLowerCase();
    let userId = reviewerNameToUserId.get(normalizedName);

    if (!userId) {
      reviewerCounter += 1;
      userId = seedUuid(5, reviewerCounter);
      const email = `reviewer-${slugifyEmailPart(review.reviewerName)}-${reviewerCounter}@seed.craftsmen.local`;

      await prisma.user.upsert({
        where: { id: userId },
        update: { name: review.reviewerName, email, role: "USER" },
        create: { id: userId, name: review.reviewerName, email, role: "USER" },
      });

      reviewerNameToUserId.set(normalizedName, userId);
    }

    await prisma.review.upsert({
      where: {
        userId_craftsmanId: {
          userId,
          craftsmanId,
        },
      },
      update: {
        rating: review.rating,
        comment: review.comment,
        isHidden: false,
      },
      create: {
        userId,
        craftsmanId,
        rating: review.rating,
        comment: review.comment,
        createdAt: new Date(review.createdAt),
      },
    });
  }

  // 4. Seed complaints
  const fallbackCraftsmanId =
    mockCraftsmanIdToProfileId.values().next().value ?? null;

  if (fallbackCraftsmanId) {
    for (let i = 0; i < complaints.length; i++) {
      const complaint = complaints[i];
      const reporterId = seedUuid(6, i + 1);
      const complaintId = seedUuid(7, i + 1);
      const reporterEmail = `reporter-${slugifyEmailPart(complaint.reporter)}-${i + 1}@seed.craftsmen.local`;

      await prisma.user.upsert({
        where: { id: reporterId },
        update: { name: complaint.reporter, email: reporterEmail, role: "USER" },
        create: {
          id: reporterId,
          name: complaint.reporter,
          email: reporterEmail,
          role: "USER",
        },
      });

      const targetCraftsmanId =
        craftsmanNameToProfileId.get(complaint.craftsmanName.toLowerCase()) ??
        fallbackCraftsmanId;

      await prisma.complaint.upsert({
        where: { id: complaintId },
        update: {
          reason: mapComplaintReason(complaint.type),
          details: complaint.details,
          status: complaint.status === "new" ? "OPEN" : "RESOLVED",
          userId: reporterId,
          craftsmanId: targetCraftsmanId,
        },
        create: {
          id: complaintId,
          reason: mapComplaintReason(complaint.type),
          details: complaint.details,
          status: complaint.status === "new" ? "OPEN" : "RESOLVED",
          userId: reporterId,
          craftsmanId: targetCraftsmanId,
          createdAt: new Date(`${complaint.createdAt}T12:00:00.000Z`),
        },
      });
    }
  }

  console.log(
    `Seeded ${craftsmen.length} craftsmen, ${applications.length} applications, ${reviews.length} reviews, and ${complaints.length} complaints.`
  );
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

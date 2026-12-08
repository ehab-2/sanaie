import { prisma } from "@/lib/prisma";
import { governorate as governoratesList } from "@/data/governorates";
import { trades as tradesList } from "@/data/trades";
import type { Prisma } from "@/lib/generated/prisma/client";
import type { Application } from "@/types/application";
import type {
  Craftsman,
  CraftsmanDirectoryEntry,
} from "@/types/craftsman";

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] ?? "")
    .join("")
    .toUpperCase();
}

function getTradeLabel(tradeSlugOrLabel: string): string {
  const lower = tradeSlugOrLabel.trim().toLowerCase();
  return (
    tradesList.find(
      (item) => item.slug === lower || item.label.toLowerCase() === lower
    )?.label ?? tradeSlugOrLabel
  );
}

function getGovernorateLabel(govSlugOrLabel: string): string {
  const lower = govSlugOrLabel.trim().toLowerCase();
  return (
    governoratesList.find(
      (item) => item.slug === lower || item.label.toLowerCase() === lower
    )?.label ?? govSlugOrLabel
  );
}

const craftsmanWithDetailsArgs = {
  include: {
    user: {
      select: {
        name: true,
      },
    },
    photos: {
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        url: true,
      },
    },
    reviews: {
      where: { isHidden: false },
      select: {
        rating: true,
      },
    },
  },
} satisfies Prisma.CraftsmanProfileDefaultArgs;

const craftsmanWithDirectoryDetailsArgs = {
  ...craftsmanWithDetailsArgs,
  omit: {
    phone: true,
    whatsapp: true,
  },
} satisfies Prisma.CraftsmanProfileDefaultArgs;

type CraftsmanWithDetails = Prisma.CraftsmanProfileGetPayload<
  typeof craftsmanWithDetailsArgs
>;

type CraftsmanWithDirectoryDetails = Prisma.CraftsmanProfileGetPayload<
  typeof craftsmanWithDirectoryDetailsArgs
>;

function toCraftsmanDirectoryEntry(
  profile: CraftsmanWithDirectoryDetails
): CraftsmanDirectoryEntry {
  const reviewsCount = profile.reviews.length;
  const ratingSum = profile.reviews.reduce((sum, r) => sum + r.rating, 0);
  const rating =
    reviewsCount > 0 ? Math.round((ratingSum / reviewsCount) * 10) / 10 : 0;

  return {
    id: profile.id,
    name: profile.user.name,
    initials: getInitials(profile.user.name),
    avatarUrl: profile.avatarUrl ?? undefined,
    status: profile.status === "SUSPENDED" ? "suspended" : "active",
    trade: profile.trade,
    tradeLabel: getTradeLabel(profile.trade),
    governorate: getGovernorateLabel(profile.governorate),
    experience: profile.yearsExp,
    rating,
    reviewsCount,
    about: profile.bio,
    selectedWork: profile.photos.map((photo) => photo.url),
  };
}

function toCraftsmanDto(profile: CraftsmanWithDetails): Craftsman {
  return {
    ...toCraftsmanDirectoryEntry(profile),
    whatsapp: profile.whatsapp,
    phone: profile.phone,
  };
}

export type CraftsmanDirectoryFilters = {
  trade?: string;
  governorate?: string;
  q?: string;
};

/**
 * Finds approved craftsmen matching optional trade, governorate, and text filters.
 */
export async function findApprovedCraftsmen(
  filters: CraftsmanDirectoryFilters = {},
  pagination?: { skip: number; take: number }
): Promise<CraftsmanDirectoryEntry[]> {
  const tradeFilter = filters.trade?.trim().toLowerCase();
  const govFilter = filters.governorate?.trim().toLowerCase();
  const textQuery = filters.q?.trim();

  const where: Prisma.CraftsmanProfileWhereInput = {
    status: "APPROVED",
  };

  if (tradeFilter) {
    where.trade = { equals: tradeFilter, mode: "insensitive" };
  }

  if (govFilter && govFilter !== "all") {
    const govLabel = getGovernorateLabel(govFilter);
    where.OR = [
      { governorate: { equals: govFilter, mode: "insensitive" } },
      { governorate: { equals: govLabel, mode: "insensitive" } },
    ];
  }

  if (textQuery) {
    where.AND = [
      {
        OR: [
          { user: { name: { contains: textQuery, mode: "insensitive" } } },
          { trade: { contains: textQuery, mode: "insensitive" } },
          { bio: { contains: textQuery, mode: "insensitive" } },
        ],
      },
    ];
  }

  const profiles = await prisma.craftsmanProfile.findMany({
    where,
    ...craftsmanWithDirectoryDetailsArgs,
    ...(pagination ? { skip: pagination.skip, take: pagination.take } : {}),
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  });

  return profiles.map(toCraftsmanDirectoryEntry);
}

/**
 * Finds top-rated approved craftsmen for the homepage showcase.
 */
export async function findTrustedCraftsmen(
  limit = 6
): Promise<CraftsmanDirectoryEntry[]> {
  const profiles = await prisma.craftsmanProfile.findMany({
    where: { status: "APPROVED" },
    ...craftsmanWithDirectoryDetailsArgs,
  });

  return profiles
    .map(toCraftsmanDirectoryEntry)
    .sort((a, b) => {
      if (b.rating !== a.rating) return b.rating - a.rating;
      return b.reviewsCount - a.reviewsCount;
    })
    .slice(0, limit);
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isValidCraftsmanProfileId(id: string): boolean {
  return UUID_REGEX.test(id);
}

/**
 * Finds a single approved craftsman profile by ID.
 */
export async function findApprovedCraftsmanById(
  id: string
): Promise<Craftsman | null> {
  if (!isValidCraftsmanProfileId(id)) {
    return null;
  }

  const profile = await prisma.craftsmanProfile.findFirst({
    where: { id, status: "APPROVED" },
    ...craftsmanWithDetailsArgs,
  });

  return profile ? toCraftsmanDto(profile) : null;
}

/**
 * Finds a craftsman's directory data by owner ID, including non-public statuses.
 */
export async function findCraftsmanDirectoryProfileByUserId(
  userId: string
): Promise<Craftsman | null> {
  const profile = await prisma.craftsmanProfile.findUnique({
    where: { userId },
    ...craftsmanWithDetailsArgs,
  });

  return profile ? toCraftsmanDto(profile) : null;
}

export type CraftsmanWorkGallery = {
  id: string;
  name: string;
  trade: string;
  tradeLabel: string;
  governorate: string;
  photos: string[];
};

/**
 * Finds an approved craftsman's work gallery photos.
 */
export async function findCraftsmanWorkGallery(
  id: string
): Promise<CraftsmanWorkGallery | null> {
  if (!isValidCraftsmanProfileId(id)) {
    return null;
  }

  const profile = await prisma.craftsmanProfile.findFirst({
    where: { id, status: "APPROVED" },
    select: {
      id: true,
      trade: true,
      governorate: true,
      user: { select: { name: true } },
      photos: {
        orderBy: { createdAt: "asc" },
        select: { url: true },
      },
    },
  });

  if (!profile) return null;

  return {
    id: profile.id,
    name: profile.user.name,
    trade: profile.trade,
    tradeLabel: getTradeLabel(profile.trade),
    governorate: getGovernorateLabel(profile.governorate),
    photos: profile.photos.map((photo) => photo.url),
  };
}

/**
 * Finds the craftsman profile belonging to a specific user, regardless of status.
 */
export async function findCraftsmanProfileByUserId(userId: string) {
  return prisma.craftsmanProfile.findUnique({
    where: { userId },
    include: {
      photos: {
        orderBy: { createdAt: "asc" },
      },
    },
  });
}

/**
 * Fetches editable profile fields and portfolio photos for a craftsman.
 */
export async function findCraftsmanProfileForEdit(userId: string) {
  return prisma.craftsmanProfile.findUnique({
    where: { userId },
    select: {
      id: true,
      trade: true,
      governorate: true,
      bio: true,
      yearsExp: true,
      whatsapp: true,
      status: true,
      user: { select: { name: true } },
      photos: {
        orderBy: { createdAt: "asc" },
        select: { id: true, url: true },
      },
    },
  });
}

/**
 * Updates a craftsman's profile fields and portfolio photo records atomically.
 */
export async function updateCraftsmanProfile(input: {
  userId: string;
  name: string;
  trade: string;
  governorate: string;
  whatsapp: string;
  yearsExp: number;
  bio: string;
  keepPhotoIds: string[];
  photoUrls: string[];
}) {
  return prisma.$transaction(async (tx) => {
    const profile = await tx.craftsmanProfile.update({
      where: { userId: input.userId },
      data: {
        trade: input.trade,
        governorate: input.governorate,
        whatsapp: input.whatsapp,
        phone: input.whatsapp,
        yearsExp: input.yearsExp,
        bio: input.bio,
      },
      select: { id: true },
    });

    await tx.user.update({
      where: { id: input.userId },
      data: { name: input.name },
    });

    await tx.craftsmanPhoto.deleteMany({
      where: {
        craftsmanId: profile.id,
        ...(input.keepPhotoIds.length > 0
          ? { id: { notIn: input.keepPhotoIds } }
          : {}),
      },
    });

    if (input.photoUrls.length > 0) {
      await tx.craftsmanPhoto.createMany({
        data: input.photoUrls.map((url) => ({
          craftsmanId: profile.id,
          url,
        })),
      });
    }

    return tx.craftsmanPhoto.findMany({
      where: { craftsmanId: profile.id },
      orderBy: { createdAt: "asc" },
      select: { id: true, url: true },
    });
  });
}

/**
 * Lists pending craftsman applications for admin review.
 */
export async function findPendingApplications(): Promise<Application[]> {
  const profiles = await prisma.craftsmanProfile.findMany({
    where: { status: "PENDING" },
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { name: true } },
      photos: {
        orderBy: { createdAt: "asc" },
        select: { url: true },
      },
    },
  });

  return profiles.map((profile) => ({
    id: profile.id,
    name: profile.user.name,
    trade: getTradeLabel(profile.trade),
    governorate: getGovernorateLabel(profile.governorate),
    experienceYears: profile.yearsExp,
    submittedAt: profile.createdAt.toISOString().slice(0, 10),
    about: profile.bio,
    phone: profile.phone,
    photos: profile.photos.map((photo) => photo.url),
  }));
}

/**
 * Lists approved and suspended craftsmen for the admin craftsmen table.
 */
export async function findAdminCraftsmen(): Promise<Craftsman[]> {
  const profiles = await prisma.craftsmanProfile.findMany({
    where: {
      status: { in: ["APPROVED", "SUSPENDED"] },
    },
    ...craftsmanWithDetailsArgs,
    orderBy: { createdAt: "desc" },
  });

  return profiles.map(toCraftsmanDto);
}

/**
 * Creates a new pending craftsman profile along with optional portfolio photos.
 */
export async function createCraftsmanApplication(input: {
  userId: string;
  trade: string;
  governorate: string;
  whatsapp: string;
  yearsExp: number;
  bio: string;
  photoUrls?: string[];
}) {
  const photoUrls = input.photoUrls ?? [];

  return prisma.craftsmanProfile.create({
    data: {
      userId: input.userId,
      trade: input.trade,
      governorate: input.governorate,
      whatsapp: input.whatsapp,
      phone: input.whatsapp,
      yearsExp: input.yearsExp,
      bio: input.bio,
      status: "PENDING",
      photos:
        photoUrls.length > 0
          ? {
              create: photoUrls.map((url) => ({ url })),
            }
          : undefined,
    },
  });
}

/**
 * Approves a pending craftsman application and promotes regular users to CRAFTSMAN.
 */
export async function approveCraftsmanApplication(craftsmanId: string) {
  return prisma.$transaction(async (tx) => {
    const profile = await tx.craftsmanProfile.update({
      where: { id: craftsmanId },
      data: { status: "APPROVED" },
      select: { id: true, userId: true },
    });

    await tx.user.updateMany({
      where: { id: profile.userId, role: "USER" },
      data: { role: "CRAFTSMAN" },
    });

    return profile;
  });
}

/**
 * Rejects a pending craftsman application.
 */
export async function rejectCraftsmanApplication(craftsmanId: string) {
  return prisma.craftsmanProfile.update({
    where: { id: craftsmanId },
    data: { status: "REJECTED" },
  });
}

/**
 * Updates a craftsman profile's directory status (APPROVED or SUSPENDED).
 */
export async function updateCraftsmanStatus(
  craftsmanId: string,
  status: "APPROVED" | "SUSPENDED"
) {
  return prisma.craftsmanProfile.update({
    where: { id: craftsmanId },
    data: { status },
  });
}

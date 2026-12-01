import { prisma } from "@/lib/prisma";
import type {
  AdminComplaint,
  ComplaintReason,
  ComplaintResolutionAction,
} from "@/types/complaint";

const complaintReasonLabels: Record<string, string> = {
  "work-quality": "Work quality",
  communication: "Communication",
  "professional-conduct": "Professional conduct",
  safety: "Safety concern",
  other: "Other",
};

/**
 * Lists all complaints for the admin moderation table, newest first.
 */
export async function findAdminComplaints(): Promise<AdminComplaint[]> {
  const complaints = await prisma.complaint.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      user: {
        select: { name: true },
      },
      craftsman: {
        select: {
          id: true,
          user: {
            select: { name: true },
          },
        },
      },
    },
  });

  return complaints.map((complaint) => ({
    id: complaint.id,
    type: complaint.reason,
    reason: complaintReasonLabels[complaint.reason] ?? complaint.reason,
    details: complaint.details,
    reporter: complaint.user.name,
    craftsmanId: complaint.craftsmanId,
    craftsmanName: complaint.craftsman.user.name,
    createdAt: complaint.createdAt.toISOString().slice(0, 10),
    status: complaint.status === "OPEN" ? "new" : "resolved",
  }));
}

/**
 * Creates a new open complaint against a craftsman.
 */
export async function createComplaint(input: {
  userId: string;
  craftsmanId: string;
  reason: ComplaintReason;
  details: string;
}) {
  return prisma.complaint.create({
    data: {
      userId: input.userId,
      craftsmanId: input.craftsmanId,
      reason: input.reason,
      details: input.details,
      status: "OPEN",
    },
  });
}

/**
 * Resolves or dismisses a complaint and applies the chosen moderation action.
 */
export async function resolveComplaintTransaction(
  complaintId: string,
  action: ComplaintResolutionAction
) {
  return prisma.$transaction(async (tx) => {
    const complaint = await tx.complaint.update({
      where: { id: complaintId },
      data: {
        status: action === "dismiss" ? "DISMISSED" : "RESOLVED",
      },
      select: {
        id: true,
        userId: true,
        craftsmanId: true,
      },
    });

    if (action === "suspend") {
      await tx.craftsmanProfile.update({
        where: { id: complaint.craftsmanId },
        data: { status: "SUSPENDED" },
      });
    } else if (action === "hide-review") {
      await tx.review.updateMany({
        where: {
          userId: complaint.userId,
          craftsmanId: complaint.craftsmanId,
        },
        data: { isHidden: true },
      });
    }

    return complaint;
  });
}

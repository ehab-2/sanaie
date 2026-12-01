import { prisma } from "@/lib/prisma";
import type { SupportRequestStatus } from "@/lib/generated/prisma/enums";
import type { AdminSupportRequest } from "@/types/support";

export async function createSupportRequest(input: {
  name: string;
  email: string;
  message: string;
}) {
  return prisma.supportRequest.create({
    data: {
      name: input.name || null,
      email: input.email,
      message: input.message,
    },
    select: { id: true },
  });
}

export async function findSupportRequests(): Promise<AdminSupportRequest[]> {
  const requests = await prisma.supportRequest.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      message: true,
      status: true,
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return requests.map((request) => ({
    ...request,
    status: request.status === "OPEN" ? "open" : "resolved",
    createdAt: request.createdAt.toISOString(),
  }));
}

export async function updateSupportRequestStatus(
  id: string,
  status: SupportRequestStatus,
) {
  return prisma.supportRequest.update({
    where: { id },
    data: { status },
    select: { id: true },
  });
}

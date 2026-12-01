import { prisma } from "@/lib/prisma";
import type { ProfileStatus, Role } from "@/lib/generated/prisma/enums";

export type CurrentUser = {
  id: string;
  email: string;
  name: string;
  role: Role;
  createdAt: Date;
  craftsmanProfile: {
    id: string;
    status: ProfileStatus;
  } | null;
};

/**
 * Fetches a User record by ID along with their craftsman profile status, if any.
 */
export async function findUserById(id: string): Promise<CurrentUser | null> {
  return prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      createdAt: true,
      craftsmanProfile: {
        select: {
          id: true,
          status: true,
        },
      },
    },
  });
}

/**
 * Checks whether an account with the given email exists.
 */
export async function userExistsByEmail(email: string): Promise<boolean> {
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  return user !== null;
}

/**
 * Creates or updates a User record synced from Supabase Auth.
 */
export async function upsertUserFromAuth(input: {
  id: string;
  email: string;
  name: string;
  updateName?: boolean;
}) {
  return prisma.user.upsert({
    where: { id: input.id },
    update: input.updateName
      ? { email: input.email, name: input.name }
      : { email: input.email },
    create: {
      id: input.id,
      email: input.email,
      name: input.name,
    },
  });
}

/**
 * Updates a user's application role.
 */
export async function updateUserRole(id: string, role: Role) {
  return prisma.user.update({
    where: { id },
    data: { role },
  });
}

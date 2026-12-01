import { requireAdmin } from "@/lib/auth/session";
import { findAdminComplaints } from "@/lib/repositories/complaint.repo";
import {
  findAdminCraftsmen,
  findPendingApplications,
} from "@/lib/repositories/craftsman.repo";
import { findSupportRequests } from "@/lib/repositories/support.repo";
import type { Application } from "@/types/application";
import type { AdminComplaint } from "@/types/complaint";
import type { Craftsman } from "@/types/craftsman";
import type { AdminSupportRequest } from "@/types/support";

/**
 * Returns pending craftsman applications for admin review.
 */
export async function getPendingApplications(): Promise<Application[]> {
  await requireAdmin();
  return findPendingApplications();
}

/**
 * Returns approved and suspended craftsmen for the admin directory table.
 */
export async function getAdminCraftsmen(): Promise<Craftsman[]> {
  await requireAdmin();
  return findAdminCraftsmen();
}

/**
 * Returns all complaints for the admin moderation table.
 */
export async function getAdminComplaints(): Promise<AdminComplaint[]> {
  await requireAdmin();
  return findAdminComplaints();
}

/**
 * Returns support requests for the admin inbox.
 */
export async function getAdminSupportRequests(): Promise<AdminSupportRequest[]> {
  await requireAdmin();
  return findSupportRequests();
}

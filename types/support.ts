export type SupportRequestStatus = "open" | "resolved";

export type AdminSupportRequest = {
  id: string;
  name: string | null;
  email: string;
  message: string;
  status: SupportRequestStatus;
  createdAt: string;
};

export type ComplaintReason =
  | "work-quality"
  | "communication"
  | "professional-conduct"
  | "safety"
  | "other";

export type ComplaintStatus = "new" | "resolved";

export type ComplaintResolutionAction = "dismiss" | "suspend" | "hide-review";

export type Complaint = {
  id: string;
  craftsmanId: string;
  reason: ComplaintReason;
  details: string;
  createdAt: string;
};

export type AdminComplaint = {
  id: string;
  type: string;
  reason: string;
  details: string;
  reporter: string;
  craftsmanId: string;
  craftsmanName: string;
  createdAt: string;
  status: ComplaintStatus;
};

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { resolveComplaintAction } from "@/lib/actions/admin";
import type {
  AdminComplaint,
  ComplaintResolutionAction,
  ComplaintStatus,
} from "@/types/complaint";
import ComplaintsDetails from "./complaintsDetails";
import { useLanguage } from "@/components/common/LanguageProvider";
import { toast } from "sonner";

function formatDate(date: string, locale: "ar" | "en") {
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-EG" : "en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(`${date}T12:00:00`));
}

function ComplaintsTable({
  initialComplaints,
}: {
  initialComplaints: AdminComplaint[];
}) {
  const router = useRouter();
  const { locale, t } = useLanguage();
  const [activeTab, setActiveTab] = useState<ComplaintStatus>("new");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<{
    id: string;
    action: ComplaintResolutionAction;
  } | null>(null);

  const newCount = initialComplaints.filter((c) => c.status === "new").length;
  const resolvedCount = initialComplaints.filter(
    (c) => c.status === "resolved",
  ).length;
  const visibleComplaints = initialComplaints.filter(
    (c) => c.status === activeTab,
  );

  const selectedComplaint = initialComplaints.find(
    (complaint) => complaint.id === selectedId,
  );

  useEffect(() => {
    if (!selectedComplaint) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !pendingAction) setSelectedId(null);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [pendingAction, selectedComplaint]);

  async function handleResolve(id: string, action: ComplaintResolutionAction) {
    if (pendingAction) return;
    setPendingAction({ id, action });
    try {
      const result = await resolveComplaintAction(id, action);
      if (!result.ok) {
        toast.error(
          t(result.error ?? "Could not resolve complaint. Please try again."),
        );
        return;
      }

      toast.success(
        t(
          action === "dismiss"
            ? "Complaint dismissed."
            : action === "suspend"
              ? "Craftsman suspended after complaint."
              : "Review hidden.",
        ),
      );
      setSelectedId(null);
      router.refresh();
    } catch (error) {
      console.error("Failed to resolve complaint.", error);
      toast.error(t("Could not resolve complaint. Please try again."));
    } finally {
      setPendingAction(null);
    }
  }

  return (
    <>
      <div className="mt-7 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveTab("new")}
          className={`cursor-pointer rounded-md border px-4 py-2 font-mono text-[10px] uppercase tracking-[0.18em] transition-colors ${
            activeTab === "new"
              ? "border-foreground bg-foreground text-background"
              : "border-border bg-card text-muted-foreground hover:text-foreground"
          }`}
        >
          {t("New ({count})", { count: newCount })}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("resolved")}
          className={`cursor-pointer rounded-md border px-4 py-2 font-mono text-[10px] uppercase tracking-[0.18em] transition-colors ${
            activeTab === "resolved"
              ? "border-foreground bg-foreground text-background"
              : "border-border bg-card text-muted-foreground hover:text-foreground"
          }`}
        >
          {t("Resolved ({count})", { count: resolvedCount })}
        </button>
      </div>

      <div className="mt-5 overflow-x-auto rounded-md border border-border bg-card">
        <table className="w-full min-w-175 table-fixed border-collapse text-start">
          <colgroup>
            <col className="w-[18%]" />
            <col className="w-[42%]" />
            <col className="w-[16%]" />
            <col className="w-[14%]" />
            <col className="w-[10%]" />
          </colgroup>
          <thead>
            <tr className="border-b border-border">
              <th scope="col" className="px-4 py-3.5 mono-label">
                {t("Type")}
              </th>
              <th scope="col" className="px-3 py-3.5 mono-label">
                {t("Reason")}
              </th>
              <th scope="col" className="px-3 py-3.5 mono-label">
                {t("Reporter")}
              </th>
              <th scope="col" className="px-3 py-3.5 mono-label">
                {t("Date")}
              </th>
              <th scope="col" className="px-4 py-3.5 text-end mono-label">
                {t("Status")}
              </th>
            </tr>
          </thead>
          <tbody>
            {visibleComplaints.map((complaint) => (
              <tr
                key={complaint.id}
                onClick={() => setSelectedId(complaint.id)}
                className="cursor-pointer border-b border-border last:border-b-0 hover:bg-accent/50"
              >
                <td className="px-4 py-3.5 text-[13px] font-medium text-foreground">
                  {t(complaint.type)}
                </td>
                <td className="truncate px-3 py-3.5 text-[12px] text-muted-foreground">
                  {t(complaint.reason)}
                </td>
                <td className="px-3 py-3.5 text-[12px] text-muted-foreground">
                  {complaint.reporter}
                </td>
                <td className="px-3 py-3.5 font-mono text-[9px] uppercase tracking-widest text-muted-foreground">
                  {formatDate(complaint.createdAt, locale)}
                </td>
                <td className="px-4 py-3.5 text-end">
                  <span
                    className={`inline-flex border px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.14em] ${
                      complaint.status === "new"
                        ? "border-border text-muted-foreground"
                        : "border-primary/50 text-primary"
                    }`}
                  >
                    {t(complaint.status)}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {visibleComplaints.length === 0 && (
          <p className="px-5 py-10 text-center text-sm text-muted-foreground">
            {activeTab === "new"
              ? t("No open complaints to review.")
              : t("No resolved complaints yet.")}
          </p>
        )}
      </div>

      {selectedComplaint && (
        <ComplaintsDetails
          key={selectedComplaint.id}
          complaint={selectedComplaint}
          pendingAction={
            pendingAction?.id === selectedComplaint.id
              ? pendingAction.action
              : null
          }
          onClose={() => setSelectedId(null)}
          onResolve={handleResolve}
        />
      )}
    </>
  );
}

export default ComplaintsTable;

"use client"
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  approveApplicationAction,
  rejectApplicationAction,
} from "@/lib/actions/admin";
import type { Application } from "@/types/application";
import ApplicationDetails from "./ApplicationDetails";
import { useLanguage } from "@/components/common/LanguageProvider";
import { toast } from "sonner";

function formatDate(date: string, locale: "ar" | "en") {
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-EG" : "en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(`${date}T12:00:00`));
}

function getInitials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function ApplicationsTable({
  initialApplications,
}: {
  initialApplications: Application[];
}) {
  const router = useRouter();
  const { locale, t } = useLanguage();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pendingDecision, setPendingDecision] = useState<{
    id: string;
    decision: "approve" | "reject";
  } | null>(null);

  const selectedApplication = initialApplications.find(
    (application) => application.id === selectedId,
  );

  useEffect(() => {
    if (!selectedApplication) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !pendingDecision) setSelectedId(null);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [pendingDecision, selectedApplication]);

  async function reviewApplication(id: string, decision: "approve" | "reject") {
    if (pendingDecision) return;
    setPendingDecision({ id, decision });
    try {
      const result =
        decision === "approve"
          ? await approveApplicationAction(id)
          : await rejectApplicationAction(id);
      if (!result.ok) {
        toast.error(t(result.error ?? "Could not update application. Please try again."));
        return;
      }

      toast.success(
        t(decision === "approve" ? "Application approved." : "Application rejected."),
      );
      setSelectedId(null);
      router.refresh();
    } catch (error) {
      console.error("Failed to review application.", error);
      toast.error(t("Could not update application. Please try again."));
    } finally {
      setPendingDecision(null);
    }
  }

  return (
    <>
      <div>
        <div className="mt-7 overflow-x-auto rounded-md border border-border bg-card">
          <table className="w-full min-w-175 table-fixed border-collapse text-start">
            <colgroup>
              <col className="w-[35%]" />
              <col className="w-[18%]" />
              <col className="w-[22%]" />
              <col className="w-[13%]" />
              <col className="w-[12%]" />
            </colgroup>
            <thead>
              <tr className="border-b border-border">
                <th scope="col" className="px-4 py-3.5 mono-label">
                  {t("Name")}
                </th>
                <th scope="col" className="px-3 py-3.5 mono-label">
                  {t("Trade")}
                </th>
                <th scope="col" className="px-3 py-3.5 mono-label">
                  {t("Governorate")}
                </th>
                <th scope="col" className="px-3 py-3.5 text-end mono-label">
                  {t("Experience")}
                </th>
                <th scope="col" className="px-4 py-3.5 text-end mono-label">
                  {t("Date")}
                </th>
              </tr>
            </thead>
            <tbody>
              {initialApplications.map((application) => (
                <tr
                  key={application.id}
                  onClick={() => setSelectedId(application.id)}
                  className="cursor-pointer border-b border-border last:border-b-0 hover:bg-accent/50"
                >
                  <td className="px-4 py-2.5">
                    <div className="flex w-full items-center gap-3 text-start">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-foreground font-mono text-[10px] text-background">
                        {getInitials(application.name)}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-[13px] font-medium text-foreground">
                          {application.name}
                        </span>
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-[12px] text-muted-foreground">
                    {t(application.trade)}
                  </td>
                  <td className="px-3 py-2.5 text-[12px] text-muted-foreground">
                    {t(application.governorate)}
                  </td>
                  <td className="px-3 py-2.5 text-end text-[12px] font-medium">
                    {t("{count} yrs", { count: application.experienceYears })}
                  </td>
                  <td className="px-4 py-2.5 text-end font-mono text-[9px] uppercase tracking-widest text-muted-foreground">
                    {formatDate(application.submittedAt, locale)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {initialApplications.length === 0 && (
            <p className="px-5 py-10 text-center text-sm text-muted-foreground">
              {t("No applications are waiting for review.")}
            </p>
          )}
        </div>
      </div>

      {selectedApplication && (
        <ApplicationDetails
          key={selectedApplication.id}
          application={selectedApplication}
          pendingDecision={
            pendingDecision?.id === selectedApplication.id
              ? pendingDecision.decision
              : null
          }
          onClose={() => setSelectedId(null)}
          onReview={reviewApplication}
        />
      )}
    </>
  );
}

export default ApplicationsTable;
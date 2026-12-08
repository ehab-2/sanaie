"use client";

import { useOptimistic, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { setSupportRequestStatusAction } from "@/lib/actions/support";
import type {
  AdminSupportRequest,
  SupportRequestStatus,
} from "@/types/support";
import { useLanguage } from "@/components/common/LanguageProvider";
import { toast } from "sonner";

function formatDate(date: string, locale: "ar" | "en") {
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-EG" : "en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(new Date(date));
}

function SupportInbox({
  initialRequests,
}: {
  initialRequests: AdminSupportRequest[];
}) {
  const router = useRouter();
  const { locale, t } = useLanguage();
  const [requests, updateOptimistic] = useOptimistic(
    initialRequests,
    (
      current,
      update: { id: string; status: SupportRequestStatus },
    ) =>
      current.map((request) =>
        request.id === update.id
          ? { ...request, status: update.status }
          : request,
      ),
  );
  const [activeTab, setActiveTab] = useState<SupportRequestStatus>("open");
  const [actionError, setActionError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const openCount = requests.filter(
    (request) => request.status === "open",
  ).length;
  const resolvedCount = requests.filter(
    (request) => request.status === "resolved",
  ).length;
  const visibleRequests = requests.filter(
    (request) => request.status === activeTab,
  );

  function changeStatus(id: string, status: SupportRequestStatus) {
    startTransition(async () => {
      try {
        updateOptimistic({ id, status });
        const result = await setSupportRequestStatusAction(id, status);
        if (!result.ok) {
          const errorMessage =
            result.error ??
            "Could not update support request. Please try again.";
          setActionError(errorMessage);
          toast.error(t(errorMessage));
          router.refresh();
          return;
        }

        setActionError(null);
        toast.success(
          t(
            status === "resolved"
              ? "Support request resolved."
              : "Support request reopened.",
          ),
        );
        router.refresh();
      } catch (error) {
        console.error("Failed to update support request.", error);
        const errorMessage =
          "Could not update support request. Please try again.";
        setActionError(errorMessage);
        toast.error(t(errorMessage));
        router.refresh();
      }
    });
  }

  return (
    <>
      {actionError && (
        <p
          role="alert"
          className="mt-5 rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {t(actionError)}
        </p>
      )}

      <div className="mt-7 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveTab("open")}
          className={`cursor-pointer rounded-md border px-4 py-2 font-mono text-[10px] uppercase tracking-[0.18em] transition-colors ${
            activeTab === "open"
              ? "border-foreground bg-foreground text-background"
              : "border-border bg-card text-muted-foreground hover:text-foreground"
          }`}
        >
          {t("Open ({count})", { count: openCount })}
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
        <table className="w-full min-w-225 border-collapse text-start">
          <thead>
            <tr className="border-b border-border">
              <th scope="col" className="px-4 py-3.5 mono-label">
                {t("User")}
              </th>
              <th scope="col" className="px-3 py-3.5 mono-label">
                {t("Request")}
              </th>
              <th scope="col" className="px-3 py-3.5 mono-label">
                {t("Submitted")}
              </th>
              <th scope="col" className="px-4 py-3.5 text-end mono-label">
                {t("Action")}
              </th>
            </tr>
          </thead>
          <tbody>
            {visibleRequests.map((request) => (
              <tr
                key={request.id}
                className="border-b border-border last:border-b-0"
              >
                <td className="min-w-55 px-4 py-4 align-top">
                  <p className="text-[13px] font-medium text-foreground">
                    {request.name || t("Name not provided")}
                  </p>
                  <a
                    href={`mailto:${request.email}`}
                    className="mt-1 block break-all text-[12px] text-muted-foreground underline underline-offset-2 hover:text-primary"
                  >
                    {request.email}
                  </a>
                </td>
                <td className="min-w-100 px-3 py-4 align-top text-[12px] leading-relaxed text-muted-foreground">
                  <p className="whitespace-pre-wrap break-words">
                    {request.message}
                  </p>
                </td>
                <td className="whitespace-nowrap px-3 py-4 align-top font-mono text-[10px] text-muted-foreground">
                  <time dateTime={request.createdAt}>
                    {formatDate(request.createdAt, locale)}
                  </time>
                </td>
                <td className="px-4 py-4 text-end align-top">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() =>
                      changeStatus(
                        request.id,
                        request.status === "open" ? "resolved" : "open",
                      )
                    }
                    className="h-9 cursor-pointer rounded-md border border-border px-3 font-mono text-[9px] uppercase tracking-[0.14em] text-foreground transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {t(request.status === "open" ? "Resolve" : "Reopen")}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {visibleRequests.length === 0 && (
          <p className="px-5 py-10 text-center text-sm text-muted-foreground">
            {activeTab === "open"
              ? t("There are no open support requests.")
              : t("There are no resolved support requests.")}
          </p>
        )}
      </div>
    </>
  );
}

export default SupportInbox;

"use client";

import { X } from "lucide-react";
import type {
  AdminComplaint,
  ComplaintResolutionAction,
} from "@/types/complaint";
import { useLanguage } from "@/components/common/LanguageProvider";

function formatDate(date: string, locale: "ar" | "en") {
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-EG" : "en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(`${date}T12:00:00`));
}

type ComplaintsDetailsProps = {
  complaint: AdminComplaint;
  pendingAction?: ComplaintResolutionAction | null;
  onClose: () => void;
  onResolve: (id: string, action: ComplaintResolutionAction) => void;
};

function ComplaintsDetails({
  complaint,
  pendingAction = null,
  onClose,
  onResolve,
}: ComplaintsDetailsProps) {
  const { locale, t } = useLanguage();
  const isPending = pendingAction !== null;
  const isResolved = complaint.status === "resolved";

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55"
      onClick={() => {
        if (!isPending) onClose();
      }}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="complaint-title"
        className="flex h-full w-full max-w-126 flex-col border-l border-border bg-background shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="relative border-b border-border px-6 pb-5 pt-5">
          <button
            type="button"
            disabled={isPending}
            onClick={onClose}
            aria-label={t("Close complaint details")}
            className="absolute end-3 top-3 inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md border border-primary text-muted-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
          >
            <X size={14} />
          </button>
          <h2
            id="complaint-title"
            className="mt-3 font-heading text-xl font-medium tracking-tight text-foreground"
          >
            {t(complaint.type)}
          </h2>
          <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
            {t(complaint.reason)}
          </p>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6">
          <section>
            <h3 className="mono-label">{t("What was reported")}</h3>
            <p className="mt-2 text-[13px] leading-relaxed text-foreground/90">
              {complaint.details}
            </p>
          </section>

          <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5">
            <div>
              <dt className="mono-label">{t("Reporter")}</dt>
              <dd className="mt-1 text-[13px] font-medium text-foreground">
                {complaint.reporter}
              </dd>
            </div>
            <div>
              <dt className="mono-label">{t("Date")}</dt>
              <dd className="mt-1 text-[13px] font-medium text-foreground">
                {formatDate(complaint.createdAt, locale)}
              </dd>
            </div>
            <div>
              <dt className="mono-label">{t("Craftsman")}</dt>
              <dd className="mt-1 text-[13px] font-medium text-foreground">
                {complaint.craftsmanName}
              </dd>
            </div>
            <div>
              <dt className="mono-label">{t("Type")}</dt>
              <dd className="mt-1 text-[13px] font-medium text-foreground">
                {complaint.type}
              </dd>
            </div>
          </dl>
        </div>

        <footer className="border-t border-border px-6 py-4">
          {isResolved ? (
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                {t("This complaint is resolved")}
              </span>
              <button
                type="button"
                onClick={onClose}
                className="h-9 cursor-pointer rounded-md border border-border px-4 font-mono text-[9px] uppercase tracking-[0.16em] text-foreground transition-colors hover:bg-accent"
              >
                {t("Close")}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={isPending}
                onClick={() => onResolve(complaint.id, "dismiss")}
                className="h-9 cursor-pointer rounded-md border border-border font-mono text-[9px] uppercase tracking-[0.16em] text-foreground transition-colors hover:bg-accent-foreground hover:text-accent disabled:cursor-not-allowed disabled:opacity-50"
              >
                {pendingAction === "dismiss" ? t("Dismissing...") : t("Dismiss")}
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={() => onResolve(complaint.id, "suspend")}
                className="h-9 cursor-pointer rounded-md border border-destructive font-mono text-[9px] uppercase tracking-[0.16em] text-destructive transition-colors hover:bg-destructive hover:text-destructive-foreground disabled:cursor-not-allowed disabled:opacity-50"
              >
                {pendingAction === "suspend"
                  ? t("Suspending...")
                  : t("Suspend Craftsman")}
              </button>
            </div>
          )}
        </footer>
      </aside>
    </div>
  );
}

export default ComplaintsDetails;

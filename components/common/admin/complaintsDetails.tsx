"use client";

import { X } from "lucide-react";
import { AdminComplaint } from "@/types/complaint";

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(`${date}T12:00:00`));
}

type ComplaintsDetailsProps = {
  complaint: AdminComplaint;
  onClose: () => void;
  onResolve: (id: string) => void;
};

function ComplaintsDetails({
  complaint,
  onClose,
  onResolve,
}: ComplaintsDetailsProps) {
  const isResolved = complaint.status === "resolved";

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55"
      onClick={onClose}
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
            onClick={onClose}
            aria-label="Close complaint details"
            className="absolute right-3 top-3 inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md border border-primary text-muted-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
          >
            <X size={14} />
          </button>
          <h2
            id="complaint-title"
            className="mt-3 font-heading text-xl font-medium tracking-tight text-foreground"
          >
            {complaint.type}
          </h2>
          <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
            {complaint.reason}
          </p>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6">
          <section>
            <h3 className="mono-label">What was reported</h3>
            <p className="mt-2 text-[13px] leading-relaxed text-foreground/90">
              {complaint.details}
            </p>
          </section>

          <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5">
            <div>
              <dt className="mono-label">Reporter</dt>
              <dd className="mt-1 text-[13px] font-medium text-foreground">
                {complaint.reporter}
              </dd>
            </div>
            <div>
              <dt className="mono-label">Date</dt>
              <dd className="mt-1 text-[13px] font-medium text-foreground">
                {formatDate(complaint.createdAt)}
              </dd>
            </div>
            <div>
              <dt className="mono-label">Craftsman</dt>
              <dd className="mt-1 text-[13px] font-medium text-foreground">
                {complaint.craftsmanName}
              </dd>
            </div>
            <div>
              <dt className="mono-label">Type</dt>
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
                This complaint is resolved
              </span>
              <button
                type="button"
                onClick={onClose}
                className="h-9 cursor-pointer rounded-md border border-border px-4 font-mono text-[9px] uppercase tracking-[0.16em] text-foreground transition-colors hover:bg-accent"
              >
                Close
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => onResolve(complaint.id)}
                className="h-9 cursor-pointer rounded-md border border-border font-mono text-[9px] uppercase tracking-[0.16em] text-foreground transition-colors hover:bg-accent"
              >
                Dismiss
              </button>
              <button
                type="button"
                onClick={() => onResolve(complaint.id)}
                className="h-9 cursor-pointer rounded-md border border-destructive font-mono text-[9px] uppercase tracking-[0.16em] text-destructive transition-colors hover:bg-destructive hover:text-destructive-foreground"
              >
                Suspend Craftsman
              </button>
              <button
                type="button"
                onClick={() => onResolve(complaint.id)}
                className="h-9 cursor-pointer rounded-md border border-border font-mono text-[9px] uppercase tracking-[0.16em] text-foreground transition-colors hover:bg-accent"
              >
                Hide Review
              </button>
            </div>
          )}
        </footer>
      </aside>
    </div>
  );
}

export default ComplaintsDetails;

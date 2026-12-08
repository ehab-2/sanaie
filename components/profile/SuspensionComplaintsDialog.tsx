"use client";

import { useState } from "react";
import { FileWarning, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useLanguage } from "@/components/common/LanguageProvider";
import type { CraftsmanSuspensionComplaints } from "@/lib/repositories/complaint.repo";

function formatComplaintDate(date: string, locale: "ar" | "en"): string {
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-EG" : "en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(`${date}T12:00:00`));
}

export default function SuspensionComplaintsDialog({
  suspensionComplaints,
}: {
  suspensionComplaints: CraftsmanSuspensionComplaints;
}) {
  const [open, setOpen] = useState(false);
  const { t, locale } = useLanguage();
  const { complaints, totalCount } = suspensionComplaints;
  const remainingCount = Math.max(0, totalCount - complaints.length);

  if (totalCount === 0 || complaints.length === 0) {
    return null;
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md border border-border bg-background px-4 font-mono text-[10px] uppercase tracking-[0.16em] text-foreground transition-colors hover:border-foreground hover:bg-foreground hover:text-background"
      >
        <FileWarning size={14} aria-hidden="true" />
        {t("View reason")}
      </button>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="center"
          showCloseButton={false}
          className="max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-md border border-border bg-card p-6 text-foreground sm:p-8"
        >
          <SheetHeader className="flex-row items-start justify-between gap-4 p-0">
            <div className="space-y-2">
              <p className="mono-label">{t("Suspension reason")}</p>
              <SheetTitle className="font-heading text-xl font-medium">
                {t(
                  totalCount === 1
                    ? "Customer complaint"
                    : "Customer complaints ({count})",
                  { count: totalCount }
                )}
              </SheetTitle>
              <SheetDescription className="sr-only">
                {t("Customer complaints associated with your profile suspension.")}
              </SheetDescription>
            </div>
            <SheetClose
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={t("Close")}
                  className="shrink-0 border border-border text-muted-foreground hover:text-foreground"
                />
              }
            >
              <X size={16} />
            </SheetClose>
          </SheetHeader>

          <div className="mt-6 space-y-3">
            {complaints.map((complaint) => (
              <article
                key={complaint.id}
                className="rounded-md border border-border bg-background/70 p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-destructive">
                    {t(complaint.reason)}
                  </span>
                  <time className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                    {formatComplaintDate(complaint.createdAt, locale)}
                  </time>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-foreground/90">
                  {complaint.details}
                </p>
              </article>
            ))}

            {remainingCount > 0 && (
              <p className="rounded-md border border-dashed border-border bg-background/50 px-4 py-3 text-center font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                {t("+{count} more complaints", { count: remainingCount })}
              </p>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}

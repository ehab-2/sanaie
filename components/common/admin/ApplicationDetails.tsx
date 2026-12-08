"use client"
import { Application } from "@/types/application";
import { useState } from "react";
import Image from "next/image";
import { X } from "lucide-react";
import { useLanguage } from "@/components/common/LanguageProvider";


function getInitials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function formatDate(date: string, locale: "ar" | "en") {
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-EG" : "en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(`${date}T12:00:00`));
}

function ApplicationDetails({
  application,
  pendingDecision = null,
  onClose,
  onReview,
}: {
  application: Application;
  pendingDecision?: "approve" | "reject" | null;
  onClose: () => void;
  onReview: (id: string, decision: "approve" | "reject") => void;
}) {
  const { locale, t } = useLanguage();
  const isPending = pendingDecision !== null;
  const [showAllPhotos, setShowAllPhotos] = useState(false);
  const visiblePhotos = showAllPhotos
    ? application.photos
    : application.photos.slice(0, 4);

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
        aria-labelledby="application-title"
        className="flex h-full w-full max-w-[504px] flex-col border-l border-border bg-background shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="relative border-b border-border px-6 pb-5 pt-5">
          <button
            type="button"
            disabled={isPending}
            onClick={onClose}
            aria-label={t("Close application details")}
            className="absolute end-3 top-3 inline-flex h-6 w-6 items-center justify-center rounded-md border border-primary text-muted-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
          >
            <X size={14} />
          </button>
          <div className="mt-3 flex items-center gap-3">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center bg-foreground font-mono text-sm uppercase tracking-[0.14em] text-background">
              {getInitials(application.name)}
            </div>
            <div className="min-w-0">
              <h2
                id="application-title"
                className="font-heading text-xl font-medium tracking-tight"
              >
                {application.name}
              </h2>
              <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
                {t(application.trade)} · {t(application.governorate)}
              </p>
            </div>
          </div>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6">
          <section>
            <h3 className="mono-label">{t("About the work")}</h3>
            <p className="mt-2 text-[13px] leading-relaxed text-foreground/90">
              {application.about}
            </p>
          </section>

          <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5">
            <div>
              <dt className="mono-label">{t("Trade")}</dt>
              <dd className="mt-1 text-[13px] font-medium">
                {t(application.trade)}
              </dd>
            </div>
            <div>
              <dt className="mono-label">{t("Governorate")}</dt>
              <dd className="mt-1 text-[13px] font-medium">
                {t(application.governorate)}
              </dd>
            </div>
            <div>
              <dt className="mono-label">{t("Experience")}</dt>
              <dd className="mt-1 text-[13px] font-medium">
                {t("{count} years", { count: application.experienceYears })}
              </dd>
            </div>
            <div>
              <dt className="mono-label">{t("Submitted")}</dt>
              <dd className="mt-1 text-[13px] font-medium">
                {formatDate(application.submittedAt, locale)}
              </dd>
            </div>
            <div>
              <dt className="mono-label">{t("Phone")}</dt>
              <dd className="mt-1 text-[13px] font-medium">
                <a
                  href={`tel:${application.phone.replaceAll(" ", "")}`}
                  className="hover:text-primary"
                >
                  {application.phone}
                </a>
              </dd>
            </div>
            <div>
              <dt className="mono-label">{t("Photos")}</dt>
              <dd className="mt-1 text-[13px] font-medium">
                {t("{count} attached", { count: application.photos.length })}
              </dd>
            </div>
          </dl>

          <section className="mt-8">
            <div className="flex items-center justify-between gap-4">
              <h3 className="mono-label">{t("Portfolio")}</h3>
              {application.photos.length > 4 && (
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => setShowAllPhotos((showing) => !showing)}
                  className="cursor-pointer font-mono text-[9px] uppercase tracking-[0.16em] transition-colors hover:text-primary disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {t(showAllPhotos ? "Show less" : "Show more")}
                </button>
              )}
            </div>
            {visiblePhotos.length > 0 ? (
              <div className="mt-3 grid grid-cols-2 gap-2">
                {visiblePhotos.map((photo, index) => (
                  <div
                    key={`${photo}-${index}`}
                    className="relative aspect-[4/3] overflow-hidden rounded-sm border border-border bg-card"
                  >
                    <Image
                      src={photo}
                      alt={t("{trade} portfolio image {number}", {
                        trade: t(application.trade),
                        number: index + 1,
                      })}
                      fill
                      sizes="(max-width: 504px) 45vw, 224px"
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-muted-foreground">
                {t("No portfolio photos attached.")}
              </p>
            )}
          </section>
        </div>

        <footer className="grid grid-cols-2 gap-2 border-t border-border px-6 py-4">
          <button
            type="button"
            disabled={isPending}
            onClick={() => onReview(application.id, "approve")}
            className="h-9 cursor-pointer rounded-md bg-foreground font-mono text-[9px] uppercase tracking-[0.16em] text-background transition-colors hover:bg-primary hover:text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
          >
            {pendingDecision === "approve"
              ? t("Approving...")
              : t("Approve")}
          </button>
          <button
            type="button"
            disabled={isPending}
            onClick={() => onReview(application.id, "reject")}
            className="h-9 cursor-pointer rounded-md border border-destructive font-mono text-[9px] uppercase tracking-[0.16em] text-destructive transition-colors hover:bg-destructive hover:text-destructive-foreground disabled:cursor-not-allowed disabled:opacity-50"
          >
            {pendingDecision === "reject"
              ? t("Rejecting...")
              : t("Reject")}
          </button>
        </footer>
      </aside>
    </div>
  );
}

export default ApplicationDetails;
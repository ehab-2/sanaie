"use client";

import Image from "next/image";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  BadgeCheck,
  MapPin,
  MessageCircle,
  Star,
} from "lucide-react";
import type { Craftsman } from "@/types/craftsman";
import type { Review, ReviewDraft } from "@/types/review";
import type { CraftsmanSuspensionComplaints } from "@/lib/repositories/complaint.repo";
import ProfileFeedbackActions from "./ProfileFeedbackActions";
import CraftsmanProfileOwnerActions from "./CraftsmanProfileOwnerActions";
import type { CraftsmanProfileEditorData } from "./CraftsmanProfileEditor";
import CraftsmanReviews from "./CraftsmanReviews";
import SuspensionComplaintsDialog from "./SuspensionComplaintsDialog";
import { useLanguage } from "@/components/common/LanguageProvider";

type CraftsmanProfileContentProps =
  | {
      mode: "owner";
      craftsman: Craftsman;
      reviews: Review[];
      editableProfile: CraftsmanProfileEditorData;
      suspensionComplaints?: CraftsmanSuspensionComplaints;
    }
  | {
      mode?: "public";
      craftsman: Craftsman;
      reviews: Review[];
      isSignedIn: boolean;
      userReview: ReviewDraft | null;
    };

export default function CraftsmanProfileContent(
  props: CraftsmanProfileContentProps
) {
  const { t } = useLanguage();
  const { craftsman, reviews } = props;
  const workImages = craftsman.selectedWork ?? [];
  const averageRating =
    reviews.reduce((total, review) => total + review.rating, 0) /
    (reviews.length || 1);

  const isOwnerSuspended =
    props.mode === "owner" && craftsman.status === "suspended";
  const suspensionComplaints =
    props.mode === "owner" ? props.suspensionComplaints : undefined;

  return (
    <main className="mx-auto w-full max-w-320 flex-1 px-5 py-8 md:px-10 md:py-12">
      {props.mode !== "owner" && (
        <Link
          href="/craftspeople"
          className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft size={14} className="rtl:-scale-x-100" />
          {t("All craftspeople")}
        </Link>
      )}

      {isOwnerSuspended && (
        <div
          role="alert"
          className="mt-6 flex flex-col justify-between gap-4 rounded-md border border-destructive/40 bg-destructive/10 p-5 sm:flex-row sm:items-center sm:p-6"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle
              size={18}
              className="mt-0.5 shrink-0 text-destructive"
              aria-hidden="true"
            />
            <div className="space-y-1">
              <h2 className="font-heading text-base font-medium text-destructive">
                {t("Your craftsman profile is suspended")}
              </h2>
              <p className="text-sm leading-relaxed text-foreground/90">
                {t(
                  "Your profile is currently hidden from the public craftspeople list. If you believe this is a mistake or want to appeal, you can send a complaint to support."
                )}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {suspensionComplaints && suspensionComplaints.totalCount > 0 && (
              <SuspensionComplaintsDialog
                suspensionComplaints={suspensionComplaints}
              />
            )}
            <Link
              href="/support"
              className="inline-flex h-10 shrink-0 items-center justify-center rounded-md border border-destructive bg-background px-4 font-mono text-[10px] uppercase tracking-[0.16em] text-destructive transition-colors hover:bg-destructive hover:text-destructive-foreground"
            >
              {t("Send complaint to support")}
            </Link>
          </div>
        </div>
      )}

      <div className="mt-6 grid overflow-hidden rounded-md border border-border bg-card lg:grid-cols-[0.85fr_1.15fr]">
        <section className="border-b border-border p-6 sm:p-8 lg:border-e lg:border-b-0">
          <div className="flex h-14 w-14 items-center justify-center bg-foreground font-mono text-sm uppercase tracking-[0.14em] text-background">
            {craftsman.initials}
          </div>

          <h1 className="mt-6 flex items-center gap-2 font-heading text-2xl font-medium tracking-tight">
            {craftsman.name}
            <BadgeCheck size={17} className="text-primary" aria-label={t("Verified")} />
          </h1>
          <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            {t(craftsman.tradeLabel)}
          </p>

          <dl className="mt-8 divide-y divide-border border-y border-border">
            <div className="flex items-center justify-between gap-4 py-4">
              <dt className="mono-label">{t("Based in")}</dt>
              <dd className="text-end text-sm">{t(craftsman.governorate)}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-4">
              <dt className="mono-label">{t("Experience")}</dt>
              <dd className="text-end text-sm">
                {t("{count} years", { count: craftsman.experience })}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-4">
              <dt className="mono-label">{t("Rating")}</dt>
              <dd className="inline-flex items-center gap-1.5 text-sm">
                {reviews.length > 0 ? (
                  <>
                    <Star
                      size={14}
                      className="text-primary"
                      fill="currentColor"
                    />
                    {averageRating.toFixed(1)}
                    <span className="text-muted-foreground">
                      ({reviews.length})
                    </span>
                  </>
                ) : (
                  <span className="text-muted-foreground">{t("No reviews yet")}</span>
                )}
              </dd>
            </div>
          </dl>

          <div className="mt-7 grid gap-3">
            {props.mode !== "owner" && (
              <a
                href={`https://wa.me/${craftsman.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-primary px-5 font-mono text-[10px] uppercase tracking-[0.16em] text-primary-foreground transition-colors hover:bg-foreground hover:text-background"
              >
                <MessageCircle size={15} />
                {t("WhatsApp")}
              </a>
            )}
            {props.mode === "owner" ? (
              <CraftsmanProfileOwnerActions
                initialProfile={props.editableProfile}
              />
            ) : (
              <ProfileFeedbackActions
                key={craftsman.id}
                craftsmanId={craftsman.id}
                craftsmanName={craftsman.name}
                isSignedIn={props.isSignedIn}
                userReview={props.userReview}
              />
            )}
          </div>
        </section>

        <section className="p-6 sm:p-8">
          <h2 className="mono-label">{t("About")}</h2>
          <p className="mt-4 text-[15px] leading-relaxed text-foreground/90">
            {craftsman.about}
          </p>

          <div className="mt-8 border-t border-border pt-6">
            <div className="flex items-center justify-between gap-4">
              <h2 className="mono-label">{t("Selected work")}</h2>
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                <MapPin size={12} />
                {t(craftsman.governorate)}
              </span>
            </div>

            {workImages.length > 0 ? (
              <>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  {workImages.slice(0, 4).map((src, index) => (
                    <Link
                      key={`${src}-${index}`}
                      href={`/craftspeople/craftsman/${craftsman.id}/work`}
                      aria-label={t("View all work by {name}", {
                        name: craftsman.name,
                      })}
                      className="group relative aspect-4/3 overflow-hidden rounded-sm bg-background"
                    >
                      <Image
                        src={src}
                        alt={t("{trade} work sample {number}", {
                          trade: t(craftsman.tradeLabel),
                          number: index + 1,
                        })}
                        fill
                        sizes="(max-width: 640px) 45vw, (max-width: 1024px) 35vw, 25vw"
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </Link>
                  ))}
                </div>
                <Link
                  href={`/craftspeople/craftsman/${craftsman.id}/work`}
                  className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-md border border-border font-mono text-[10px] uppercase tracking-[0.16em] transition-colors hover:bg-foreground hover:text-background"
                >
                  {t("View all work")}
                </Link>
              </>
            ) : (
              <p className="mt-4 rounded-md border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
                {t("No work has been added yet.")}
              </p>
            )}
          </div>

          <CraftsmanReviews reviews={reviews} />
        </section>
      </div>
    </main>
  );
}

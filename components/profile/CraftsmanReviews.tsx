"use client";

import { Star } from "lucide-react";
import type { Review } from "@/types/review";
import { useLanguage } from "@/components/common/LanguageProvider";

function EmptyReviews({ label }: { label: string }) {
  return (
    <div className="mt-4 rounded-md border border-dashed border-border px-4 py-8 text-center">
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  );
}

export default function CraftsmanReviews({reviews,}: {reviews: Review[];}) {
  const { locale, t } = useLanguage();
  const writtenReviews = reviews.filter((review) => review.comment.trim());

  return (
    <section className="mt-8 border-t border-border pt-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="mono-label">{t("Reviews")}</h2>
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
          {writtenReviews.length}{" "}
          {t(writtenReviews.length === 1 ? "review" : "reviews")}
        </span>
      </div>

      {writtenReviews.length === 0 ? (
        <EmptyReviews label={t("No written reviews yet.")} />
      ) : (
        <div className="mt-4">
          {writtenReviews.map((review) => (
            <article
              key={review.id}
              className="border-b border-border py-4 first:pt-0"
            >
              <div className="flex items-center justify-between gap-4">
                <h3 className="text-lg font-semibold">
                  {review.reviewerName}
                </h3>
                <div
                  aria-label={t("{rating} out of 5 stars", {
                    rating: review.rating,
                  })}
                  className="flex items-center gap-0.5"
                >
                  {Array.from({ length: 5 }, (_, index) => (
                    <Star
                      key={index}
                      size={14}
                      className={
                        index < review.rating
                          ? "text-primary"
                          : "text-muted-foreground"
                      }
                      fill={index < review.rating ? "currentColor" : "none"}
                      aria-hidden="true"
                    />
                  ))}
                </div>
              </div>
              <p className="mt-2 max-w-120 wrap-break-word text-sm leading-relaxed text-foreground/90 sm:text-[15px]">
                {review.comment}
              </p>
              <time
                dateTime={review.createdAt}
                className="mt-3 block text-end font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground"
              >
                {new Date(review.createdAt).toLocaleDateString(
                  locale === "ar" ? "ar-EG" : "en-GB",
                  {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                  },
                )}
              </time>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

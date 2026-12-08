"use client";

import { Star, X } from "lucide-react";
import { type FormEvent, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { submitComplaint, submitReview } from "@/lib/actions/feedback";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import {
  validateComplaintInput,
  validateReviewInput,
  type ComplaintFieldErrors,
  type ReviewFieldErrors,
} from "@/lib/validators/feedback";
import type { ComplaintReason } from "@/types/complaint";
import type { ReviewDraft, ReviewRating } from "@/types/review";
import { useLanguage } from "@/components/common/LanguageProvider";

type FeedbackFormType = "review" | "complaint";

const reviewRatings: ReviewRating[] = [1, 2, 3, 4, 5];
const complaintReasonOptions = [
  { value: "work-quality", label: "Work quality" },
  { value: "communication", label: "Communication" },
  { value: "professional-conduct", label: "Professional conduct" },
  { value: "safety", label: "Safety concern" },
  { value: "other", label: "Other" },
] satisfies { value: ComplaintReason; label: string }[];

function getComplaintReason(value: string | null): ComplaintReason | null {
  return (
    complaintReasonOptions.find((option) => option.value === value)?.value ??
    null
  );
}

export default function ProfileFeedbackForm({
  form,
  craftsmanId,
  craftsmanName,
  initialReview,
  onReviewSaved,
  onClose,
}: {
  form: FeedbackFormType;
  craftsmanId: string;
  craftsmanName: string;
  initialReview: ReviewDraft | null;
  onReviewSaved: (review: ReviewDraft) => void;
  onClose: () => void;
}) {
  const { t } = useLanguage();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);
  const [selectedRating, setSelectedRating] = useState<ReviewRating | null>(
    initialReview?.rating ?? null
  );
  const [comment, setComment] = useState(initialReview?.comment ?? "");
  const [reviewErrors, setReviewErrors] = useState<ReviewFieldErrors>({});

  const [complaintReason, setComplaintReason] =
    useState<ComplaintReason | null>(null);
  const [details, setDetails] = useState("");
  const [complaintErrors, setComplaintErrors] = useState<ComplaintFieldErrors>(
    {}
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError(null);

    if (form === "review") {
      const { data, fieldErrors } = validateReviewInput({
        rating: selectedRating,
        comment,
      });
      setReviewErrors(fieldErrors);
      if (
        !data ||
        selectedRating === null ||
        Object.keys(fieldErrors).length > 0
      ) {
        return;
      }

      const formData = new FormData();
      formData.set("rating", String(data.rating));
      formData.set("review", data.comment);

      startTransition(async () => {
        try {
          const result = await submitReview(craftsmanId, {}, formData);
          if (result.fieldErrors) {
            setReviewErrors(result.fieldErrors);
          }
          if (result.error) {
            setServerError(result.error);
            return;
          }
          if (result.fieldErrors) {
            return;
          }
          if (result.ok) {
            onReviewSaved({ rating: selectedRating, comment: data.comment });
            router.refresh();
            onClose();
          }
        } catch (error) {
          console.error("Failed to save review.", error);
          const errorMessage = "Could not save your review. Please try again.";
          setServerError(errorMessage);
        }
      });
      return;
    }

    const { fieldErrors } = validateComplaintInput({
      reason: complaintReason,
      details,
    });
    setComplaintErrors(fieldErrors);
    if (Object.keys(fieldErrors).length > 0) {
      return;
    }

    const formData = new FormData();
    formData.set("reason", complaintReason ?? "");
    formData.set("details", details);

    startTransition(async () => {
      try {
        const result = await submitComplaint(craftsmanId, {}, formData);
        if (result.fieldErrors) {
          setComplaintErrors(result.fieldErrors);
        }
        if (result.error) {
          setServerError(result.error);
          return;
        }
        if (result.fieldErrors) {
          return;
        }
        if (result.ok) {
          router.refresh();
          onClose();
        }
      } catch (error) {
        console.error("Failed to submit complaint.", error);
        const errorMessage =
          "Could not submit your complaint. Please try again.";
        setServerError(errorMessage);
      }
    });
  }

  return (
    <Sheet
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <SheetContent
        side="center"
        showCloseButton={false}
        className="max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-md border border-border bg-card p-6 text-foreground sm:p-8"
      >
        <div>
          <SheetHeader className="flex-row items-start justify-between gap-4 p-0">
            <div className="space-y-2">
              <p className="mono-label">
                {form === "review"
                  ? initialReview
                    ? t("Edit your review")
                    : t("Share feedback")
                  : t("Report a concern")}
              </p>
              <SheetTitle className="font-heading text-xl font-medium">
                {form === "review"
                  ? initialReview
                    ? t("Edit your review of {name}", { name: craftsmanName })
                    : t("Review {name}", { name: craftsmanName })
                  : t("Complaint about {name}", { name: craftsmanName })}
              </SheetTitle>
              <SheetDescription className="sr-only">
                {t("Feedback form for {name}.", { name: craftsmanName })}
              </SheetDescription>
            </div>
            <SheetClose
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={t("Close form")}
                  className="shrink-0 border border-border text-muted-foreground hover:text-foreground"
                />
              }
            >
              <X size={16} />
            </SheetClose>
          </SheetHeader>

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            {serverError && (
              <div
                role="alert"
                className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive"
              >
                {t(serverError)}
              </div>
            )}
            {form === "review" ? (
              <>
                <fieldset className="space-y-2">
                  <legend className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                    {t("Rating")}
                  </legend>
                  <div className="flex items-center gap-2">
                    {reviewRatings.map((rating) => (
                      <label key={rating} className="cursor-pointer rounded-sm">
                        <input
                          type="radio"
                          name="rating"
                          value={rating}
                          checked={selectedRating === rating}
                          onChange={() => {
                            setSelectedRating(rating);
                            setReviewErrors((prev) => ({
                              ...prev,
                              rating: undefined,
                            }));
                          }}
                          className="peer sr-only"
                        />
                        <Star
                          size={24}
                          aria-hidden="true"
                          className={`peer-focus-visible:rounded-sm peer-focus-visible:outline peer-focus-visible:outline-ring ${
                            selectedRating !== null &&
                            rating <= selectedRating
                              ? "fill-primary text-primary"
                              : "text-muted-foreground"
                          }`}
                        />
                        <span className="sr-only">
                          {t(rating === 1 ? "{count} star" : "{count} stars", {
                            count: rating,
                          })}
                        </span>
                      </label>
                    ))}
                  </div>
                  {reviewErrors.rating && (
                    <p className="text-xs text-destructive">
                      {t(reviewErrors.rating)}
                    </p>
                  )}
                </fieldset>
                <div className="space-y-2">
                  <label
                    htmlFor="review-comment"
                    className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground"
                  >
                    {t("Your review (optional)")}
                  </label>
                  <Textarea
                    id="review-comment"
                    name="review"
                    value={comment}
                    onChange={(e) => {
                      setComment(e.target.value);
                      setReviewErrors((prev) => ({
                        ...prev,
                        comment: undefined,
                      }));
                    }}
                    aria-invalid={Boolean(reviewErrors.comment)}
                    maxLength={2000}
                    rows={4}
                    className="h-40 resize-none"
                  />
                  {reviewErrors.comment && (
                    <p className="text-xs text-destructive">
                      {t(reviewErrors.comment)}
                    </p>
                  )}
                </div>
              </>
            ) : (
              <>
                <div className="space-y-2">
                  <label
                    htmlFor="complaint-reason"
                    className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground"
                  >
                    {t("Reason")}
                  </label>
                  <Select
                    name="reason"
                    value={complaintReason}
                    onValueChange={(value) => {
                      setComplaintReason(getComplaintReason(value));
                      setComplaintErrors((prev) => ({
                        ...prev,
                        reason: undefined,
                      }));
                    }}
                  >
                    <SelectTrigger
                      id="complaint-reason"
                      aria-invalid={Boolean(complaintErrors.reason)}
                      className="h-11! w-full rounded-md border-input bg-background px-4 py-3 text-sm focus-visible:border-primary focus-visible:ring-primary/50"
                    >
                      <SelectValue placeholder={t("Select a reason")} />
                    </SelectTrigger>
                    <SelectContent>
                      {complaintReasonOptions.map(({ value, label }) => (
                        <SelectItem key={value} value={value}>
                          {t(label)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {complaintErrors.reason && (
                    <p className="text-xs text-destructive">
                      {t(complaintErrors.reason)}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <label
                    htmlFor="complaint-details"
                    className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground"
                  >
                    {t("Details")}
                  </label>
                  <Textarea
                    id="complaint-details"
                    name="details"
                    value={details}
                    onChange={(e) => {
                      setDetails(e.target.value);
                      setComplaintErrors((prev) => ({
                        ...prev,
                        details: undefined,
                      }));
                    }}
                    aria-invalid={Boolean(complaintErrors.details)}
                    maxLength={2000}
                    rows={4}
                    className="h-40 resize-none"
                  />
                  {complaintErrors.details && (
                    <p className="text-xs text-destructive">
                      {t(complaintErrors.details)}
                    </p>
                  )}
                </div>
              </>
            )}
            <Button
              type="submit"
              disabled={isPending}
              className="h-11 w-full cursor-pointer rounded-md bg-foreground px-5 font-mono text-[10px] uppercase tracking-[0.16em] text-background hover:bg-primary disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isPending
                ? t("Saving {form}...", {
                    form: t(form === "review" ? "review" : "complaint"),
                  })
                : form === "review" && initialReview
                  ? t("Update review")
                  : t("Submit {form}", {
                      form: t(form === "review" ? "review" : "complaint"),
                    })}
            </Button>
          </form>
        </div>
      </SheetContent>
    </Sheet>
  );
}

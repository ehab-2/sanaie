"use client";

import { Flag, Star } from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { ReviewDraft } from "@/types/review";
import ProfileFeedbackForm from "./ProfileFeedbackForm";
import { useLanguage } from "@/components/common/LanguageProvider";

type FeedbackForm = "review" | "complaint";

export default function ProfileFeedbackActions({
  craftsmanId,
  craftsmanName,
  isSignedIn,
  userReview,
}: {
  craftsmanId: string;
  craftsmanName: string;
  isSignedIn: boolean;
  userReview: ReviewDraft | null;
}) {
  const { t } = useLanguage();
  const [activeForm, setActiveForm] = useState<FeedbackForm | null>(null);
  const [signInPrompt, setSignInPrompt] = useState<FeedbackForm | null>(null);
  const [existingReview, setExistingReview] = useState(userReview);

  function openForm(form: FeedbackForm) {
    if (!isSignedIn) {
      setSignInPrompt(form);
      return;
    }

    setSignInPrompt(null);
    setActiveForm(form);
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-2">
        <Button
          type="button"
          variant="outline"
          aria-haspopup="dialog"
          onClick={() => openForm("review")}
          className="h-10 w-full cursor-pointer gap-2 rounded-md border-foreground bg-transparent px-3 font-mono text-[10px] uppercase tracking-[0.16em] text-foreground hover:bg-foreground hover:text-background"
        >
          <Star size={13} />
          {t(existingReview ? "Edit review" : "Review")}
        </Button>
        <Button
          type="button"
          variant="outline"
          aria-haspopup="dialog"
          onClick={() => openForm("complaint")}
          className="h-10 w-full cursor-pointer gap-2 rounded-md border-destructive bg-transparent px-3 font-mono text-[10px] uppercase tracking-[0.16em] text-destructive hover:bg-destructive hover:text-destructive-foreground"
        >
          <Flag size={13} />
          {t("Complaint")}
        </Button>
      </div>

      {signInPrompt && (
        <p
          role="alert"
          className="mt-3 px-3 py-2 text-sm text-yellow-400"
        >
          {t("You must sign in to ")}
          {t(signInPrompt === "review" ? "write a review" : "submit a complaint")}
          .{" "}
          <Link
            href="/login"
            className="font-medium text-foreground underline underline-offset-4 transition-colors hover:text-primary"
          >
            {t("Sign in")}
          </Link>
        </p>
      )}

      {activeForm && (
        <ProfileFeedbackForm
          form={activeForm}
          craftsmanId={craftsmanId}
          craftsmanName={craftsmanName}
          initialReview={existingReview}
          onReviewSaved={setExistingReview}
          onClose={() => setActiveForm(null)}
        />
      )}
    </>
  );
}

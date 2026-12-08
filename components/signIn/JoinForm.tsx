"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { ArrowRight, ImagePlus, X } from "lucide-react";
import {
  submitCraftsmanApplication,
  type CraftsmanActionState,
} from "@/lib/actions/craftsman";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { governorate } from "@/data/governorates";
import { trades } from "@/data/trades";
import {
  ACCEPTED_IMAGE_TYPES,
  MAX_WORK_PHOTOS,
  validateJoinApplicationInput,
  type JoinFieldErrors,
} from "@/lib/validators/craftsman";
import { useLanguage } from "@/components/common/LanguageProvider";
import { toast } from "sonner";

type PhotoPreview = {
  file: File;
  previewUrl: string;
};

function JoinForm() {
  const { t } = useLanguage();
  const [trade, setTrade] = useState("plumbing");
  const [selectedGovernorate, setSelectedGovernorate] = useState("cairo");
  const [whatsapp, setWhatsapp] = useState("");
  const [publicWhatsAppConsent, setPublicWhatsAppConsent] = useState(false);
  const [yearsExp, setYearsExp] = useState("");
  const [bio, setBio] = useState("");
  const [photos, setPhotos] = useState<PhotoPreview[]>([]);
  const [fieldErrors, setFieldErrors] = useState<JoinFieldErrors>({});
  const [actionState, setActionState] = useState<CraftsmanActionState>({});
  const [isPending, startTransition] = useTransition();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const photosRef = useRef<PhotoPreview[]>([]);

  useEffect(() => {
    photosRef.current = photos;
  }, [photos]);

  useEffect(() => {
    return () => {
      photosRef.current.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    };
  }, []);

  function handlePhotoChange(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    if (files.length === 0) return;

    const remainingSlots = MAX_WORK_PHOTOS - photos.length;
    const filesToAdd = files.slice(0, Math.max(0, remainingSlots));

    const nextPreviews: PhotoPreview[] = filesToAdd.map((file) => ({
      file,
      previewUrl: URL.createObjectURL(file),
    }));

    const updatedPhotos = [...photos, ...nextPreviews];
    setPhotos(updatedPhotos);

    if (files.length > remainingSlots) {
      setFieldErrors((prev) => ({
        ...prev,
        photos: t("You can upload up to {count} work photos.", {
          count: MAX_WORK_PHOTOS,
        }),
      }));
    } else {
      setFieldErrors((prev) => ({ ...prev, photos: undefined }));
    }

    // Reset input so selecting the same file again triggers onChange
    event.target.value = "";
  }

  function handleRemovePhoto(index: number) {
    setPhotos((prev) => {
      const target = prev[index];
      if (target) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((_, i) => i !== index);
    });
    setFieldErrors((prev) => ({ ...prev, photos: undefined }));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const { fieldErrors: errors } = validateJoinApplicationInput({
      trade,
      governorate: selectedGovernorate,
      whatsapp,
      publicWhatsAppConsent,
      yearsExp,
      bio,
      photos: photos.map((item) => item.file),
    });

    setFieldErrors(errors);
    setActionState({});
    if (Object.keys(errors).length > 0) {
      toast.error(t("Please correct the highlighted fields."));
      return;
    }

    const formData = new FormData();
    formData.set("trade", trade);
    formData.set("governorate", selectedGovernorate);
    formData.set("whatsapp", whatsapp);
    formData.set(
      "publicWhatsAppConsent",
      String(publicWhatsAppConsent)
    );
    formData.set("yearsExp", yearsExp);
    formData.set("bio", bio);
    for (const item of photos) {
      formData.append("photos", item.file);
    }

    startTransition(async () => {
      try {
        const result = await submitCraftsmanApplication({}, formData);
        setActionState(result);
        if (result.fieldErrors) {
          setFieldErrors(result.fieldErrors);
        }
        if (result.error) {
          toast.error(t(result.error));
        } else if (result.fieldErrors) {
          toast.error(t("Please correct the highlighted fields."));
        }
        if (result.ok) {
          toast.success(
            t(
              result.message ??
                "Application submitted. Our team will review your profile shortly.",
            ),
          );
          photos.forEach((item) => URL.revokeObjectURL(item.previewUrl));
          setPhotos([]);
          setWhatsapp("");
          setPublicWhatsAppConsent(false);
          setYearsExp("");
          setBio("");
        }
      } catch (error) {
        console.error("Failed to submit craftsman application.", error);
        const errorMessage =
          "Could not submit your application. Please try again.";
        setActionState({ error: errorMessage });
        toast.error(t(errorMessage));
      }
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-lg border border-border bg-card p-6 shadow-sm sm:p-8"
    >
      {actionState.error && (
        <div
          role="alert"
          className="mb-5 rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {t(actionState.error)}
        </div>
      )}

      {actionState.message && (
        <div
          role="status"
          className="mb-5 rounded-md border border-primary/30 bg-primary/10 px-4 py-3 text-sm text-foreground"
        >
          {t(actionState.message)}
        </div>
      )}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {/* Trade */}
        <div>
          <label
            htmlFor="join-trade"
            className="mono-label block text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground"
          >
            {t("TRADE")}
          </label>
          <input type="hidden" name="trade" value={trade} />
          <Select
            value={trade}
            onValueChange={(value) => {
              if (value) setTrade(value);
              setFieldErrors((prev) => ({ ...prev, trade: undefined }));
            }}
          >
            <SelectTrigger
              id="join-trade"
              aria-invalid={Boolean(fieldErrors.trade)}
              className="mt-2 h-11 w-full rounded-md border-border bg-background/70 px-3 py-5 text-sm text-foreground shadow-none"
            >
              <SelectValue>
                {t(trades.find((item) => item.slug === trade)?.label ?? trade)}
              </SelectValue>
            </SelectTrigger>
            <SelectContent className="max-h-100 overflow-y-auto">
              {trades.map((item) => (
                <SelectItem key={item.slug} value={item.slug}>
                  {t(item.label)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {fieldErrors.trade && (
            <p className="mt-1.5 text-xs text-destructive">            {t(fieldErrors.trade)}</p>
          )}
        </div>

        {/* Governorate */}
        <div>
          <label
            htmlFor="join-governorate"
            className="mono-label block text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground"
          >
            {t("GOVERNORATE")}
          </label>
          <input type="hidden" name="governorate" value={selectedGovernorate} />
          <Select
            value={selectedGovernorate}
            onValueChange={(value) => {
              if (value) setSelectedGovernorate(value);
              setFieldErrors((prev) => ({ ...prev, governorate: undefined }));
            }}
          >
            <SelectTrigger
              id="join-governorate"
              aria-invalid={Boolean(fieldErrors.governorate)}
              className="mt-2 h-11 w-full rounded-md border-border bg-background/70 px-3 py-5 text-sm text-foreground shadow-none"
            >
              <SelectValue>
                {t(
                  governorate.find(
                    (item) => item.slug === selectedGovernorate,
                  )?.label ?? selectedGovernorate,
                )}
              </SelectValue>
            </SelectTrigger>
            <SelectContent className="max-h-100 overflow-y-auto">
              {governorate.map((item) => (
                <SelectItem key={item.slug} value={item.slug}>
                  {t(item.label)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {fieldErrors.governorate && (
            <p className="mt-1.5 text-xs text-destructive">
              {t(fieldErrors.governorate)}
            </p>
          )}
        </div>

        {/* WhatsApp Number */}
        <div>
          <label
            htmlFor="join-whatsapp"
            className="mono-label block text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground"
          >
            {t("WHATSAPP NUMBER")}
          </label>
          <input
            id="join-whatsapp"
            name="whatsapp"
            type="tel"
            inputMode="tel"
            value={whatsapp}
            onChange={(e) => {
              setWhatsapp(e.target.value);
              setFieldErrors((prev) => ({ ...prev, whatsapp: undefined }));
            }}
            aria-invalid={Boolean(fieldErrors.whatsapp)}
            placeholder="201001234567"
            className="mt-2 h-11 w-full rounded-md border border-border bg-background/70 px-4 text-sm text-foreground placeholder:text-muted-foreground/80 focus:outline-none focus:ring-1 focus:ring-ring"
          />
          {fieldErrors.whatsapp ? (
            <p className="mt-1.5 text-xs text-destructive">
              {t(fieldErrors.whatsapp)}
            </p>
          ) : (
            <p className="mt-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
              {t("INCLUDE THE COUNTRY CODE, E.G. 201001234567")}
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="join-whatsapp-consent"
            className="flex items-start gap-3 text-sm text-foreground"
          >
            <input
              id="join-whatsapp-consent"
              name="publicWhatsAppConsent"
              type="checkbox"
              checked={publicWhatsAppConsent}
              onChange={(event) => {
                setPublicWhatsAppConsent(event.target.checked);
                setFieldErrors((previous) => ({
                  ...previous,
                  publicWhatsAppConsent: undefined,
                }));
              }}
              aria-invalid={Boolean(fieldErrors.publicWhatsAppConsent)}
              aria-describedby={
                fieldErrors.publicWhatsAppConsent
                  ? "join-whatsapp-consent-error"
                  : undefined
              }
              className="mt-1 size-4 shrink-0 accent-primary"
            />
            <span>
              {t(
                "I understand and agree that my WhatsApp number will be visible on my approved public profile and may receive unsolicited messages."
              )}
            </span>
          </label>
          {fieldErrors.publicWhatsAppConsent && (
            <p
              id="join-whatsapp-consent-error"
              className="mt-1.5 text-xs text-destructive"
            >
              {t(fieldErrors.publicWhatsAppConsent)}
            </p>
          )}
        </div>

        {/* Years of Experience */}
        <div>
          <label
            htmlFor="join-experience"
            className="mono-label block text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground"
          >
            {t("YEARS OF EXPERIENCE")}
          </label>
          <input
            id="join-experience"
            name="yearsExp"
            type="text"
            inputMode="numeric"
            value={yearsExp}
            onChange={(e) => {
              setYearsExp(e.target.value);
              setFieldErrors((prev) => ({ ...prev, yearsExp: undefined }));
            }}
            aria-invalid={Boolean(fieldErrors.yearsExp)}
            placeholder="8"
            className="mt-2 h-11 w-full rounded-md border border-border bg-background/70 px-4 text-sm text-foreground placeholder:text-muted-foreground/80 focus:outline-none focus:ring-1 focus:ring-ring"
          />
          {fieldErrors.yearsExp && (
            <p className="mt-1.5 text-xs text-destructive">
              {t(fieldErrors.yearsExp)}
            </p>
          )}
        </div>

        {/* About Your Work */}
        <div className="sm:col-span-2">
          <label
            htmlFor="join-about"
            className="mono-label block text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground"
          >
            {t("ABOUT YOUR WORK")}
          </label>
          <textarea
            id="join-about"
            name="bio"
            rows={4}
            value={bio}
            onChange={(e) => {
              setBio(e.target.value);
              setFieldErrors((prev) => ({ ...prev, bio: undefined }));
            }}
            aria-invalid={Boolean(fieldErrors.bio)}
            placeholder={t("What do you do, which areas do you cover, what are you known for?")}
            className="mt-2 w-full resize-none rounded-md border border-border bg-background/70 p-4 text-sm text-foreground placeholder:text-muted-foreground/80 focus:outline-none focus:ring-1 focus:ring-ring"
          />
          {fieldErrors.bio && (
            <p className="mt-1.5 text-xs text-destructive">{t(fieldErrors.bio)}</p>
          )}
        </div>

        {/* Add Work Photos */}
        <div className="sm:col-span-2">
          <div className="flex items-center justify-between">
            <label
              htmlFor="join-photos"
              className="mono-label block text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground"
            >
              {t("ADD WORK PHOTOS (OPTIONAL)")}
            </label>
            <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
              {t("{count} / {max} PHOTOS", {
                count: photos.length,
                max: MAX_WORK_PHOTOS,
              })}
            </span>
          </div>

          <input
            ref={fileInputRef}
            id="join-photos"
            name="photos"
            type="file"
            accept={ACCEPTED_IMAGE_TYPES.join(",")}
            multiple
            onChange={handlePhotoChange}
            className="sr-only"
          />

          <button
            type="button"
            disabled={photos.length >= MAX_WORK_PHOTOS}
            onClick={() => fileInputRef.current?.click()}
            className="mt-2 flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-md border border-dashed border-border bg-background/50 px-4 py-6 text-center transition-colors hover:bg-background/80 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ImagePlus className="h-5 w-5 text-muted-foreground" />
            <span className="text-sm font-medium text-foreground">
              {photos.length >= MAX_WORK_PHOTOS
                ? t("Maximum number of photos selected")
                : t("Click to add photos of your work")}
            </span>
            <span className="text-[11px] text-muted-foreground">
              {t("JPG, PNG, or WebP · Max 5MB each · Up to {count} photos", {
                count: MAX_WORK_PHOTOS,
              })}
            </span>
          </button>

          {photos.length > 0 && (
            <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-6">
              {photos.map((photo, index) => (
                <div
                  key={photo.previewUrl}
                  className="group relative aspect-square overflow-hidden rounded-md border border-border bg-muted"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.previewUrl}
                    alt={t("Work photo {number}", { number: index + 1 })}
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemovePhoto(index)}
                    aria-label={t("Remove work photo {number}", {
                      number: index + 1,
                    })}
                    className="absolute end-1 top-1 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-background/90 text-foreground shadow-sm transition-colors hover:bg-destructive hover:text-destructive-foreground"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {fieldErrors.photos && (
            <p className="mt-1.5 text-xs text-destructive">
              {t(fieldErrors.photos)}
            </p>
          )}
        </div>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isPending}
        className="mt-7 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-primary px-6 text-xs font-medium uppercase tracking-[0.2em] text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span>{isPending ? t("SUBMITTING...") : t("SUBMIT APPLICATION")}</span>
        <ArrowRight className="h-4 w-4 rtl:-scale-x-100" />
      </button>
    </form>
  );
}

export default JoinForm;

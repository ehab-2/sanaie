"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Save, X } from "lucide-react";
import {
  updateCraftsmanProfile,
  type CraftsmanProfileActionState,
} from "@/lib/actions/craftsman";
import {
  ACCEPTED_IMAGE_TYPES,
  MAX_WORK_PHOTOS,
  validateCraftsmanProfileUpdateInput,
  type CraftsmanProfileFieldErrors,
} from "@/lib/validators/craftsman";
import { governorate } from "@/data/governorates";
import { trades } from "@/data/trades";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useLanguage } from "@/components/common/LanguageProvider";
import { toast } from "sonner";

type ExistingPhoto = {
  id: string;
  url: string;
};

type PhotoPreview = {
  file: File;
  previewUrl: string;
};

export type CraftsmanProfileEditorData = {
  name: string;
  trade: string;
  governorate: string;
  whatsapp: string;
  yearsExp: number;
  bio: string;
  photos: ExistingPhoto[];
};

type CraftsmanProfileEditorProps = {
  initialProfile: CraftsmanProfileEditorData;
  onSaved?: () => void;
};

export default function CraftsmanProfileEditor({
  initialProfile,
  onSaved,
}: CraftsmanProfileEditorProps) {
  const { t } = useLanguage();
  const router = useRouter();
  const [name, setName] = useState(initialProfile.name);
  const [trade, setTrade] = useState(initialProfile.trade);
  const [selectedGovernorate, setSelectedGovernorate] = useState(
    initialProfile.governorate
  );
  const [whatsapp, setWhatsapp] = useState(initialProfile.whatsapp);
  const [yearsExp, setYearsExp] = useState(String(initialProfile.yearsExp));
  const [bio, setBio] = useState(initialProfile.bio);
  const [existingPhotos, setExistingPhotos] = useState(
    initialProfile.photos
  );
  const [newPhotos, setNewPhotos] = useState<PhotoPreview[]>([]);
  const [fieldErrors, setFieldErrors] = useState<CraftsmanProfileFieldErrors>(
    {}
  );
  const [actionState, setActionState] =
    useState<CraftsmanProfileActionState>({});
  const [isPending, startTransition] = useTransition();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const photosRef = useRef<PhotoPreview[]>([]);

  useEffect(() => {
    photosRef.current = newPhotos;
  }, [newPhotos]);

  useEffect(() => {
    return () => {
      photosRef.current.forEach((photo) => URL.revokeObjectURL(photo.previewUrl));
    };
  }, []);

  function updateFieldError(
    field: keyof CraftsmanProfileFieldErrors,
    value?: string
  ) {
    setFieldErrors((previous) => ({ ...previous, [field]: value }));
  }

  function handlePhotoChange(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    if (files.length === 0) return;

    const availableSlots =
      MAX_WORK_PHOTOS - existingPhotos.length - newPhotos.length;
    const filesToAdd = files.slice(0, Math.max(0, availableSlots));
    const previews = filesToAdd.map((file) => ({
      file,
      previewUrl: URL.createObjectURL(file),
    }));

    setNewPhotos((current) => [...current, ...previews]);
    updateFieldError(
      "photos",
      files.length > availableSlots
        ? t("You can keep or upload up to {count} work photos.", {
            count: MAX_WORK_PHOTOS,
          })
        : undefined
    );
    event.target.value = "";
  }

  function removeExistingPhoto(photoId: string) {
    setExistingPhotos((current) =>
      current.filter((photo) => photo.id !== photoId)
    );
    updateFieldError("photos");
  }

  function removeNewPhoto(index: number) {
    setNewPhotos((current) => {
      const photo = current[index];
      if (photo) URL.revokeObjectURL(photo.previewUrl);
      return current.filter((_, photoIndex) => photoIndex !== index);
    });
    updateFieldError("photos");
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setActionState({});

    const { fieldErrors: errors } = validateCraftsmanProfileUpdateInput({
      name,
      trade,
      governorate: selectedGovernorate,
      whatsapp,
      yearsExp,
      bio,
      photos: newPhotos.map((photo) => photo.file),
    });

    if (existingPhotos.length + newPhotos.length > MAX_WORK_PHOTOS) {
      errors.photos = t("You can keep or upload up to {count} work photos.", {
        count: MAX_WORK_PHOTOS,
      });
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      toast.error(t("Please correct the highlighted fields."));
      return;
    }

    const formData = new FormData();
    formData.set("name", name);
    formData.set("trade", trade);
    formData.set("governorate", selectedGovernorate);
    formData.set("whatsapp", whatsapp);
    formData.set("yearsExp", yearsExp);
    formData.set("bio", bio);
    existingPhotos.forEach((photo) =>
      formData.append("keepPhotoIds", photo.id)
    );
    newPhotos.forEach((photo) => formData.append("photos", photo.file));

    startTransition(async () => {
      try {
        const result = await updateCraftsmanProfile({}, formData);
        setActionState(result);
        if (result.fieldErrors) {
          setFieldErrors(result.fieldErrors);
        }
        if (result.error) {
          toast.error(t(result.error));
        } else if (result.fieldErrors) {
          toast.error(t("Please correct the highlighted fields."));
        }
        if (result.ok && result.photos) {
          if (result.message?.includes("but some removed photos")) {
            toast.warning(t(result.message));
          } else {
            toast.success(t(result.message ?? "Your profile was updated."));
          }
          newPhotos.forEach((photo) => URL.revokeObjectURL(photo.previewUrl));
          setExistingPhotos(result.photos);
          setNewPhotos([]);
          router.refresh();
          onSaved?.();
        }
      } catch (error) {
        console.error("Failed to update craftsman profile.", error);
        const errorMessage =
          "Your profile could not be updated. Please try again.";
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
        <div>
          <label htmlFor="profile-name" className="mono-label">
            {t("FULL NAME")}
          </label>
          <input
            id="profile-name"
            name="name"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              updateFieldError("name");
            }}
            aria-invalid={Boolean(fieldErrors.name)}
            className="mt-2 h-11 w-full rounded-md border border-border bg-background/70 px-4 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
          />
          {fieldErrors.name && (
            <p className="mt-1.5 text-xs text-destructive">
              {t(fieldErrors.name)}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="profile-trade" className="mono-label">
            {t("TRADE")}
          </label>
          <Select
            value={trade}
            onValueChange={(value) => {
              if (value) setTrade(value);
              updateFieldError("trade");
            }}
          >
            <SelectTrigger
              id="profile-trade"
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
            <p className="mt-1.5 text-xs text-destructive">
              {t(fieldErrors.trade)}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="profile-governorate" className="mono-label">
            {t("GOVERNORATE")}
          </label>
          <Select
            value={selectedGovernorate}
            onValueChange={(value) => {
              if (value) setSelectedGovernorate(value);
              updateFieldError("governorate");
            }}
          >
            <SelectTrigger
              id="profile-governorate"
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

        <div>
          <label htmlFor="profile-whatsapp" className="mono-label">
            {t("WHATSAPP NUMBER")}
          </label>
          <input
            id="profile-whatsapp"
            name="whatsapp"
            type="tel"
            inputMode="tel"
            value={whatsapp}
            onChange={(event) => {
              setWhatsapp(event.target.value);
              updateFieldError("whatsapp");
            }}
            aria-invalid={Boolean(fieldErrors.whatsapp)}
            className="mt-2 h-11 w-full rounded-md border border-border bg-background/70 px-4 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
          />
          {fieldErrors.whatsapp && (
            <p className="mt-1.5 text-xs text-destructive">
              {t(fieldErrors.whatsapp)}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="profile-experience" className="mono-label">
            {t("YEARS OF EXPERIENCE")}
          </label>
          <input
            id="profile-experience"
            name="yearsExp"
            type="text"
            inputMode="numeric"
            value={yearsExp}
            onChange={(event) => {
              setYearsExp(event.target.value);
              updateFieldError("yearsExp");
            }}
            aria-invalid={Boolean(fieldErrors.yearsExp)}
            className="mt-2 h-11 w-full rounded-md border border-border bg-background/70 px-4 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
          />
          {fieldErrors.yearsExp && (
            <p className="mt-1.5 text-xs text-destructive">
              {t(fieldErrors.yearsExp)}
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="profile-bio" className="mono-label">
            {t("ABOUT YOUR WORK")}
          </label>
          <textarea
            id="profile-bio"
            name="bio"
            rows={5}
            value={bio}
            onChange={(event) => {
              setBio(event.target.value);
              updateFieldError("bio");
            }}
            aria-invalid={Boolean(fieldErrors.bio)}
            className="mt-2 w-full resize-y rounded-md border border-border bg-background/70 p-4 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
          />
          {fieldErrors.bio && (
            <p className="mt-1.5 text-xs text-destructive">
              {t(fieldErrors.bio)}
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <div className="flex items-center justify-between gap-4">
            <label htmlFor="profile-photos" className="mono-label">
              {t("PORTFOLIO PHOTOS")}
            </label>
            <span className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
              {existingPhotos.length + newPhotos.length} / {MAX_WORK_PHOTOS}
            </span>
          </div>
          <input
            ref={fileInputRef}
            id="profile-photos"
            type="file"
            accept={ACCEPTED_IMAGE_TYPES.join(",")}
            multiple
            onChange={handlePhotoChange}
            className="sr-only"
          />
          <button
            type="button"
            disabled={existingPhotos.length + newPhotos.length >= MAX_WORK_PHOTOS}
            onClick={() => fileInputRef.current?.click()}
            className="mt-2 flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-md border border-dashed border-border bg-background/50 px-4 py-6 text-center transition-colors hover:bg-background/80 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ImagePlus className="h-5 w-5 text-muted-foreground" />
            <span className="text-sm font-medium text-foreground">
              {t("Add photos of your work")}
            </span>
            <span className="text-[11px] text-muted-foreground">
              {t("JPG, PNG, or WebP · Max 5MB each · Up to {count} photos", {
                count: MAX_WORK_PHOTOS,
              })}
            </span>
          </button>
          {(existingPhotos.length > 0 || newPhotos.length > 0) && (
            <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4">
              {existingPhotos.map((photo, index) => (
                <div
                  key={photo.id}
                  className="group relative aspect-square overflow-hidden rounded-md border border-border bg-muted"
                >
                  <Image
                    src={photo.url}
                    alt={t("Portfolio photo {number}", {
                      number: index + 1,
                    })}
                    fill
                    sizes="(max-width: 640px) 30vw, 160px"
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => removeExistingPhoto(photo.id)}
                    aria-label={t("Remove portfolio photo {number}", {
                      number: index + 1,
                    })}
                    className="absolute end-1 top-1 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-background/90 text-foreground shadow-sm transition-colors hover:bg-destructive hover:text-destructive-foreground"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
              {newPhotos.map((photo, index) => (
                <div
                  key={photo.previewUrl}
                  className="group relative aspect-square overflow-hidden rounded-md border border-border bg-muted"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.previewUrl}
                    alt={t("New portfolio photo {number}", {
                      number: index + 1,
                    })}
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => removeNewPhoto(index)}
                    aria-label={t("Remove new portfolio photo {number}", {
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

      <button
        type="submit"
        disabled={isPending}
        className="mt-7 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-primary px-6 text-xs font-medium uppercase tracking-[0.2em] text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span>{isPending ? t("SAVING PROFILE...") : t("SAVE PROFILE")}</span>
        <Save className="h-4 w-4" />
      </button>
    </form>
  );
}

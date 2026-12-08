"use server";

import { revalidatePath, updateTag } from "next/cache";
import { requireUser } from "@/lib/auth/session";
import {
  craftsmanProfileCacheTag,
  PUBLIC_CRAFTSMEN_CACHE_TAG,
} from "@/lib/queries/directory";
import {
  createCraftsmanApplication,
  findCraftsmanProfileForEdit,
  findCraftsmanProfileByUserId,
  updateCraftsmanProfile as saveCraftsmanProfile,
} from "@/lib/repositories/craftsman.repo";
import { createClient } from "@/lib/supabase/server";
import {
  MAX_WORK_PHOTOS,
  validateCraftsmanProfileUpdateInput,
  validateJoinApplicationInput,
  type CraftsmanProfileFieldErrors,
  type JoinFieldErrors,
} from "@/lib/validators/craftsman";

export type CraftsmanActionState = {
  ok?: boolean;
  error?: string;
  message?: string;
  fieldErrors?: JoinFieldErrors;
};

export type CraftsmanProfileActionState = {
  ok?: boolean;
  error?: string;
  message?: string;
  fieldErrors?: CraftsmanProfileFieldErrors;
  photos?: { id: string; url: string }[];
};

const WORK_PHOTOS_BUCKET = "craftsmen-photos";

function getStringField(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

async function uploadWorkPhotos(
  userId: string,
  files: File[]
): Promise<{ photos: { path: string; url: string }[]; error?: string }> {
  if (files.length === 0) {
    return { photos: [] };
  }

  const supabase = await createClient();
  const photos: { path: string; url: string }[] = [];

  for (const file of files) {
    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const filePath = `${userId}/${crypto.randomUUID()}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from(WORK_PHOTOS_BUCKET)
      .upload(filePath, file, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      const { error: cleanupError } =
        photos.length > 0
          ? await supabase.storage
              .from(WORK_PHOTOS_BUCKET)
              .remove(photos.map((photo) => photo.path))
          : { error: null };

      return {
        photos: [],
        error: cleanupError
          ? `Failed to upload work photo: ${uploadError.message}. Temporary upload cleanup also failed: ${cleanupError.message}`
          : `Failed to upload work photo: ${uploadError.message}`,
      };
    }

    const { data } = supabase.storage
      .from(WORK_PHOTOS_BUCKET)
      .getPublicUrl(filePath);

    photos.push({ path: filePath, url: data.publicUrl });
  }

  return { photos };
}

function getOwnedWorkPhotoPath(url: string, userId: string): string | null {
  try {
    const pathname = new URL(url).pathname;
    const bucketPrefix = `/storage/v1/object/public/${WORK_PHOTOS_BUCKET}/`;
    const bucketIndex = pathname.indexOf(bucketPrefix);
    if (bucketIndex < 0) return null;

    const path = decodeURIComponent(
      pathname.slice(bucketIndex + bucketPrefix.length)
    );
    return path.startsWith(`${userId}/`) ? path : null;
  } catch {
    return null;
  }
}

export async function submitCraftsmanApplication(
  _prevState: CraftsmanActionState,
  formData: FormData
): Promise<CraftsmanActionState> {
  const user = await requireUser("/login");

  const existingProfile = await findCraftsmanProfileByUserId(user.id);
  if (existingProfile) {
    if (existingProfile.status === "PENDING") {
      return { error: "You already have an application pending review." };
    }
    if (existingProfile.status === "APPROVED") {
      return { error: "You already have an approved craftsman profile." };
    }
    if (existingProfile.status === "SUSPENDED") {
      return {
        error:
          "Your craftsman profile is currently suspended. Please contact support.",
      };
    }
    return { error: "You have already submitted an application." };
  }

  const trade = getStringField(formData, "trade");
  const governorate = getStringField(formData, "governorate");
  const whatsapp = getStringField(formData, "whatsapp");
  const publicWhatsAppConsent =
    formData.get("publicWhatsAppConsent") === "true";
  const yearsExp = getStringField(formData, "yearsExp");
  const bio = getStringField(formData, "bio");
  const photos = formData
    .getAll("photos")
    .filter((item): item is File => item instanceof File && item.size > 0);

  const { data, fieldErrors } = validateJoinApplicationInput({
    trade,
    governorate,
    whatsapp,
    publicWhatsAppConsent,
    yearsExp,
    bio,
    photos,
  });

  if (!data || Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  const { photos: uploadedPhotos, error: uploadError } = await uploadWorkPhotos(
    user.id,
    data.photos
  );

  if (uploadError) {
    return { error: uploadError };
  }

  await createCraftsmanApplication({
    userId: user.id,
    trade: data.trade,
    governorate: data.governorate,
    whatsapp: data.whatsapp,
    yearsExp: data.yearsExp,
    bio: data.bio,
    photoUrls: uploadedPhotos.map((photo) => photo.url),
  });

  revalidatePath("/join");
  revalidatePath("/dashboard/applications");
  revalidatePath("/", "layout");

  return {
    ok: true,
    message:
      "Application submitted. Our team will review your profile shortly.",
  };
}

export async function updateCraftsmanProfile(
  _prevState: CraftsmanProfileActionState,
  formData: FormData
): Promise<CraftsmanProfileActionState> {
  const user = await requireUser("/login");
  if (user.role !== "CRAFTSMAN" && user.role !== "ADMIN") {
    return { error: "Only craftspeople can edit a craftsman profile." };
  }

  const profile = await findCraftsmanProfileForEdit(user.id);
  if (!profile) {
    return { error: "Your craftsman profile could not be found." };
  }

  const name = getStringField(formData, "name");
  const trade = getStringField(formData, "trade");
  const governorate = getStringField(formData, "governorate");
  const whatsapp = getStringField(formData, "whatsapp");
  const yearsExp = getStringField(formData, "yearsExp");
  const bio = getStringField(formData, "bio");
  const photos = formData
    .getAll("photos")
    .filter((item): item is File => item instanceof File && item.size > 0);
  const submittedPhotoIds = formData.getAll("keepPhotoIds");
  const keepPhotoIds = submittedPhotoIds.filter(
    (id): id is string => typeof id === "string"
  );

  if (keepPhotoIds.length !== submittedPhotoIds.length) {
    return {
      error: "Invalid portfolio photo selection. Please reload and try again.",
    };
  }

  const ownedPhotoIds = new Set(profile.photos.map((photo) => photo.id));
  if (
    new Set(keepPhotoIds).size !== keepPhotoIds.length ||
    keepPhotoIds.some((id) => !ownedPhotoIds.has(id))
  ) {
    return {
      error: "Invalid portfolio photo selection. Please reload and try again.",
    };
  }

  const { data, fieldErrors } = validateCraftsmanProfileUpdateInput({
    name,
    trade,
    governorate,
    whatsapp,
    yearsExp,
    bio,
    photos,
  });

  if (!data || Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  if (keepPhotoIds.length + data.photos.length > MAX_WORK_PHOTOS) {
    return {
      fieldErrors: {
        photos: `You can keep or upload up to ${MAX_WORK_PHOTOS} work photos.`,
      },
    };
  }

  const removedPhotos = profile.photos.filter(
    (photo) => !keepPhotoIds.includes(photo.id)
  );
  const removedPhotoPaths = removedPhotos.map((photo) =>
    getOwnedWorkPhotoPath(photo.url, user.id)
  );
  if (removedPhotoPaths.some((path) => path === null)) {
    return {
      error:
        "Some portfolio photos could not be identified for removal. Please contact support.",
    };
  }
  const storagePathsToRemove = removedPhotoPaths.filter(
    (path): path is string => path !== null
  );

  const { photos: uploadedPhotos, error: uploadError } = await uploadWorkPhotos(
    user.id,
    data.photos
  );
  if (uploadError) {
    return { error: uploadError };
  }

  const supabase = await createClient();
  let savedPhotos: { id: string; url: string }[];
  try {
    savedPhotos = await saveCraftsmanProfile({
      userId: user.id,
      name: data.name,
      trade: data.trade,
      governorate: data.governorate,
      whatsapp: data.whatsapp,
      yearsExp: data.yearsExp,
      bio: data.bio,
      keepPhotoIds,
      photoUrls: uploadedPhotos.map((photo) => photo.url),
    });
  } catch (error) {
    const cleanupError =
      uploadedPhotos.length > 0
        ? (
            await supabase.storage
              .from(WORK_PHOTOS_BUCKET)
              .remove(uploadedPhotos.map((photo) => photo.path))
          ).error
        : null;

    console.error("Failed to update craftsman profile.", error);
    return {
      error: cleanupError
        ? "Your profile could not be updated, and temporary photo uploads could not be removed. Please contact support."
        : "Your profile could not be updated. Please try again.",
    };
  }

  let message = "Your profile was updated.";
  if (storagePathsToRemove.length > 0) {
    const { error: removalError } = await supabase.storage
      .from(WORK_PHOTOS_BUCKET)
      .remove(storagePathsToRemove);
    if (removalError) {
      message =
        "Your profile was updated, but some removed photos could not be deleted from storage. Please contact support.";
    }
  }

  updateTag(PUBLIC_CRAFTSMEN_CACHE_TAG);
  updateTag(craftsmanProfileCacheTag(profile.id));
  revalidatePath("/my-profile");
  revalidatePath(`/craftspeople/craftsman/${profile.id}`);
  revalidatePath("/craftspeople");
  revalidatePath("/");

  return { ok: true, message, photos: savedPhotos };
}

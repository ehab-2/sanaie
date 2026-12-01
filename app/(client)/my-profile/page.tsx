import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import CraftsmanProfileContent from "@/components/profile/CraftsmanProfileContent";
import { LoadingPage } from "@/components/common/LoadingPage";
import { requireUser } from "@/lib/auth/session";
import { findCraftsmanProfileForEdit } from "@/lib/repositories/craftsman.repo";
import {
  getCraftsmanProfileForOwner,
  getCraftsmanReviews,
} from "@/lib/queries/directory";

async function MyProfileContent() {
  await connection();
  const user = await requireUser("/login");
  if (user.role !== "CRAFTSMAN") {
    redirect("/");
  }

  const [profile, craftsman] = await Promise.all([
    findCraftsmanProfileForEdit(user.id),
    getCraftsmanProfileForOwner(user.id),
  ]);
  if (!profile || !craftsman) {
    notFound();
  }
  const reviews = await getCraftsmanReviews(profile.id);

  return (
    <CraftsmanProfileContent
      mode="owner"
      craftsman={craftsman}
      reviews={reviews}
      editableProfile={{
        name: profile.user.name,
        trade: profile.trade,
        governorate: profile.governorate,
        whatsapp: profile.whatsapp,
        yearsExp: profile.yearsExp,
        bio: profile.bio,
        photos: profile.photos,
      }}
    />
  );
}

export default function MyProfilePage() {
  return (
    <Suspense fallback={<LoadingPage message="Loading your profile..." />}>
      <MyProfileContent />
    </Suspense>
  );
}

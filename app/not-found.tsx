import type { Metadata } from "next";
import NotFoundContent from "@/components/common/NotFoundContent";

export const metadata: Metadata = {
  title: "الصفحة مش موجودة | صنايعي",
  description: "الصفحة اللي بتدور عليها مش موجودة.",
};

export default function NotFound() {
  return <NotFoundContent />;
}

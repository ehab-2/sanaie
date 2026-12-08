"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Star } from "lucide-react";
import { toggleCraftsmanSuspensionAction } from "@/lib/actions/admin";
import type { Craftsman } from "@/types/craftsman";
import { useLanguage } from "@/components/common/LanguageProvider";
import { toast } from "sonner";

function CraftsmenTable({
  initialCraftsmen,
}: {
  initialCraftsmen: Craftsman[];
}) {
  const router = useRouter();
  const { t } = useLanguage();
  const [pendingChange, setPendingChange] = useState<{
    id: string;
    nextStatus: "APPROVED" | "SUSPENDED";
  } | null>(null);

  async function handleStatusChange(
    id: string,
    nextStatus: "APPROVED" | "SUSPENDED",
  ) {
    if (pendingChange) return;
    setPendingChange({ id, nextStatus });
    try {
      const result = await toggleCraftsmanSuspensionAction(id, nextStatus);
      if (!result.ok) {
        toast.error(
          t(result.error ?? "Could not update craftsman status. Please try again."),
        );
        return;
      }

      toast.success(
        t(
          nextStatus === "SUSPENDED"
            ? "Craftsman suspended."
            : "Craftsman reactivated.",
        ),
      );
      router.refresh();
    } catch (error) {
      console.error("Failed to update craftsman status.", error);
      toast.error(t("Could not update craftsman status. Please try again."));
    } finally {
      setPendingChange(null);
    }
  }

  return (
    <div className="mt-7 overflow-x-auto rounded-md border border-border bg-card">
      <table className="w-full min-w-200 table-fixed border-collapse text-start">
        <colgroup>
          <col className="w-[28%]" />
          <col className="w-[18%]" />
          <col className="w-[18%]" />
          <col className="w-[12%]" />
          <col className="w-[12%]" />
          <col className="w-[12%]" />
        </colgroup>
        <thead>
          <tr className="border-b border-border">
            <th scope="col" className="px-4 py-3.5 mono-label">
              {t("Name")}
            </th>
            <th scope="col" className="px-3 py-3.5 mono-label">
              {t("Trade")}
            </th>
            <th scope="col" className="px-3 py-3.5 mono-label">
              {t("Governorate")}
            </th>
            <th scope="col" className="px-3 py-3.5 text-end mono-label">
              {t("Rating")}
            </th>
            <th scope="col" className="px-3 py-3.5 text-center mono-label">
              {t("Status")}
            </th>
            <th scope="col" className="px-4 py-3.5 text-end mono-label">
              {t("Action")}
            </th>
          </tr>
        </thead>
        <tbody>
          {initialCraftsmen.map((craftsman) => (
            <tr
              key={craftsman.id}
              className="border-b border-border last:border-b-0"
            >
              <td className="px-4 py-2.5">
                <Link
                  href={`/craftspeople/craftsman/${craftsman.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t("Open {name}'s profile in a new tab", {
                    name: craftsman.name,
                  })}
                  className="flex w-full items-center gap-3 text-start"
                >
                  <span className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden bg-foreground font-mono text-[10px] text-background">
                    {craftsman.avatarUrl ? (
                      <Image
                        src={craftsman.avatarUrl}
                        alt=""
                        fill
                        sizes="40px"
                        className="object-cover"
                      />
                    ) : (
                      craftsman.initials
                    )}
                  </span>
                  <span className="truncate text-[13px] font-medium text-foreground hover:text-primary">
                    {craftsman.name}
                  </span>
                </Link>
              </td>
              <td className="px-3 py-2.5 text-[12px] text-muted-foreground">
                {t(craftsman.tradeLabel)}
              </td>
              <td className="px-3 py-2.5 text-[12px] text-muted-foreground">
                {t(craftsman.governorate)}
              </td>
              <td className="px-3 py-2.5 text-end">
                <span className="inline-flex items-center justify-end gap-1.5 text-[12px] font-medium">
                  <Star size={12} className="fill-primary text-primary" />
                  {craftsman.rating.toFixed(1)}
                </span>
              </td>
              <td className="px-3 py-2.5 text-center">
                <span
                  className={`inline-flex border px-2 py-1 font-mono text-[9px] uppercase tracking-[0.12em] ${
                    craftsman.status === "active"
                      ? "border-primary/50 text-primary"
                      : "border-destructive text-destructive"
                  }`}
                >
                  {t(craftsman.status)}
                </span>
              </td>
              <td className="px-4 py-2.5 text-end">
                {craftsman.status === "active" ? (
                  <button
                    type="button"
                    disabled={pendingChange !== null}
                    onClick={() => handleStatusChange(craftsman.id, "SUSPENDED")}
                    className="h-9 cursor-pointer rounded-md border border-destructive px-3 font-mono text-[9px] uppercase tracking-[0.16em] text-destructive transition-colors hover:bg-destructive hover:text-destructive-foreground disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {pendingChange?.id === craftsman.id
                      ? t("Suspending...")
                      : t("Suspend")}
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={pendingChange !== null}
                    onClick={() => handleStatusChange(craftsman.id, "APPROVED")}
                    className="h-9 cursor-pointer rounded-md bg-foreground px-3 font-mono text-[9px] uppercase tracking-[0.16em] text-background transition-colors hover:bg-primary hover:text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {pendingChange?.id === craftsman.id
                      ? t("Reactivating...")
                      : t("Reactivate")}
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default CraftsmenTable;
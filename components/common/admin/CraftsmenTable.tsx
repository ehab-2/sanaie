"use client";

import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";
import { craftsmen } from "@/data/craftsmen";

function handleSuspend() {
  return undefined;
}

function handleReactivate() {
  return undefined;
}

function CraftsmenTable() {
  return (
    <div className="mt-7 overflow-x-auto rounded-md border border-border bg-card">
      <table className="w-full min-w-200 table-fixed border-collapse text-left">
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
              Name
            </th>
            <th scope="col" className="px-3 py-3.5 mono-label">
              Trade
            </th>
            <th scope="col" className="px-3 py-3.5 mono-label">
              Governorate
            </th>
            <th scope="col" className="px-3 py-3.5 text-right mono-label">
              Rating
            </th>
            <th scope="col" className="px-3 py-3.5 text-center mono-label">
              Status
            </th>
            <th scope="col" className="px-4 py-3.5 text-right mono-label">
              Action
            </th>
          </tr>
        </thead>
        <tbody>
          {craftsmen.map((craftsman) => (
            <tr
              key={craftsman.id}
              className="border-b border-border last:border-b-0"
            >
              <td className="px-4 py-2.5">
                <Link
                  href={`/craftspeople/craftsman/${craftsman.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open ${craftsman.name}'s profile in a new tab`}
                  className="flex w-full items-center gap-3 text-left"
                >
                  <span className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden bg-foreground font-mono text-[10px] text-background">
                    {craftsman.avatarUrl ? (
                      <Image
                        src={craftsman.avatarUrl}
                        alt=""
                        fill
                        sizes="40px"
                        unoptimized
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
                {craftsman.tradeLabel}
              </td>
              <td className="px-3 py-2.5 text-[12px] text-muted-foreground">
                {craftsman.governorate}
              </td>
              <td className="px-3 py-2.5 text-right">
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
                  {craftsman.status}
                </span>
              </td>
              <td className="px-4 py-2.5 text-right">
                {craftsman.status === "active" ? (
                  <button
                    type="button"
                    onClick={handleSuspend}
                    className="h-9 rounded-md border cursor-pointer border-destructive px-3 font-mono text-[9px] uppercase tracking-[0.16em] text-destructive transition-colors hover:bg-destructive hover:text-destructive-foreground"
                  >
                    Suspend
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleReactivate}
                    className="h-9 cursor-pointer rounded-md bg-foreground px-3 font-mono text-[9px] uppercase tracking-[0.16em] text-background transition-colors hover:bg-primary hover:text-primary-foreground"
                  >
                    Reactivate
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
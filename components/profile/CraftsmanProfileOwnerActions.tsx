"use client";

import { Pencil, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import CraftsmanProfileEditor, {
  type CraftsmanProfileEditorData,
} from "@/components/profile/CraftsmanProfileEditor";
import { useLanguage } from "@/components/common/LanguageProvider";

export default function CraftsmanProfileOwnerActions({
  initialProfile,
}: {
  initialProfile: CraftsmanProfileEditorData;
}) {
  const [open, setOpen] = useState(false);
  const { t } = useLanguage();

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <Button
        type="button"
        variant="outline"
        onClick={() => setOpen(true)}
        className="h-10 w-full cursor-pointer gap-2 rounded-md border border-foreground bg-transparent px-3 font-mono text-[10px] uppercase tracking-[0.16em] text-foreground hover:bg-foreground hover:text-background"
      >
        <Pencil size={13} />
        {t("Edit profile")}
      </Button>

      <SheetContent
        side="center"
        showCloseButton={false}
        className="max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-3xl overflow-y-auto rounded-md border border-border bg-background p-4 text-foreground sm:p-6"
      >
        <SheetHeader className="flex-row items-start justify-between gap-4 p-0">
          <div className="space-y-2">
            <SheetTitle className="font-heading text-xl font-medium">
              {t("Edit your profile")}
            </SheetTitle>
            <SheetDescription className="text-sm text-muted-foreground">
              {t("Update your public details and portfolio photos.")}
            </SheetDescription>
          </div>
          <SheetClose
            render={
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={t("Close profile editor")}
                className="shrink-0 border border-border text-muted-foreground hover:text-foreground"
              />
            }
          >
            <X size={16} />
          </SheetClose>
        </SheetHeader>
        <div className="mt-6">
          <CraftsmanProfileEditor
            initialProfile={initialProfile}
            onSaved={() => setOpen(false)}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}

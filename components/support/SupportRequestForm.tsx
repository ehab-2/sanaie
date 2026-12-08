"use client";

import { useActionState, useCallback, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  submitSupportRequest,
  type SupportFormState,
} from "@/lib/actions/support";
import { useLanguage } from "@/components/common/LanguageProvider";
import LanguageToggleButton from "@/components/common/LanguageToggleButton";

const initialState: SupportFormState = {};

export default function SupportRequestForm() {
  const { t } = useLanguage();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const supportAction = useCallback(
    async (previousState: SupportFormState, formData: FormData) => {
      try {
        const result = await submitSupportRequest(previousState, formData);
        if (result.message) {
          setName("");
          setEmail("");
          setMessage("");
        }
        return result;
      } catch (error) {
        console.error("Failed to submit support request.", error);
        const errorMessage =
          "Could not submit your support request. Please try again.";
        return { error: errorMessage };
      }
    },
    [],
  );
  const [state, formAction, isPending] = useActionState(
    supportAction,
    initialState,
  );

  return (
    <div className="rounded-lg border border-border bg-card p-6 shadow-sm sm:p-8">
      <div className="mb-5 flex justify-end">
        <LanguageToggleButton className="rounded-md border border-border px-3 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:text-foreground" />
      </div>
      {state.error && (
        <p
          role="alert"
          className="mb-5 rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {t(state.error)}
        </p>
      )}
      {state.message && (
        <p
          role="status"
          className="mb-5 rounded-md border border-primary/30 bg-primary/10 px-4 py-3 text-sm text-foreground"
        >
          {t(state.message)}
        </p>
      )}

      <form action={formAction} noValidate className="space-y-5">
        <div>
          <label
            htmlFor="support-name"
            className="mono-label block text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground"
          >
            {t("NAME")} <span className="normal-case tracking-normal">{t("(optional)")}</span>
          </label>
          <input
            id="support-name"
            name="name"
            type="text"
            autoComplete="name"
            maxLength={100}
            value={name}
            onChange={(event) => setName(event.target.value)}
            aria-invalid={Boolean(state.fieldErrors?.name)}
            className="mt-2 h-11 w-full rounded-md border border-border bg-background/70 px-4 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
          />
          {state.fieldErrors?.name && (
            <p className="mt-1.5 text-xs text-destructive">
              {t(state.fieldErrors.name)}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="support-email"
            className="mono-label block text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground"
          >
            {t("EMAIL ADDRESS")}
          </label>
          <input
            id="support-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-invalid={Boolean(state.fieldErrors?.email)}
            className="mt-2 h-11 w-full rounded-md border border-border bg-background/70 px-4 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
          />
          {state.fieldErrors?.email && (
            <p className="mt-1.5 text-xs text-destructive">
              {t(state.fieldErrors.email)}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="support-message"
            className="mono-label block text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground"
          >
            {t("HOW CAN WE HELP?")}
          </label>
          <textarea
            id="support-message"
            name="message"
            required
            minLength={20}
            maxLength={2000}
            rows={7}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            aria-invalid={Boolean(state.fieldErrors?.message)}
            className="mt-2 w-full resize-y rounded-md border border-border bg-background/70 px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
          />
          {state.fieldErrors?.message && (
            <p className="mt-1.5 text-xs text-destructive">
              {t(state.fieldErrors.message)}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-primary px-6 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-background shadow-sm transition-colors hover:bg-foreground hover:text-primary-foreground disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span>{isPending ? t("SENDING...") : t("SEND REQUEST")}</span>
          <ArrowRight className="h-4 w-4 rtl:-scale-x-100" />
        </button>
      </form>

      <p className="mt-6 border-t border-border pt-5 text-center text-sm text-muted-foreground">
        {t("Need to sign in? ")}
        <Link
          href="/login"
          className="font-medium text-foreground underline underline-offset-4 transition-colors hover:text-primary"
        >
          {t("Return to login")}
        </Link>
      </p>
    </div>
  );
}

"use client";

import { useActionState, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { login, signUp, type AuthActionState } from "@/lib/actions/auth";
import { useLanguage } from "@/components/common/LanguageProvider";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

type AuthFormProps = {
  mode: "login" | "signup";
  returnTo?: string;
};

const initialState: AuthActionState = {};

export default function AuthForm({ mode, returnTo }: AuthFormProps) {
  const { t } = useLanguage();
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const isSignUp = mode === "signup";
  const hasNavigated = useRef(false);

  const authAction = useCallback(
    async (previousState: AuthActionState, formData: FormData) => {
      try {
        const result = await (isSignUp ? signUp : login)(
          previousState,
          formData,
        );
        if (result.error) {
          toast.error(t(result.error));
        } else if (result.fieldErrors) {
          toast.error(t("Please correct the highlighted fields."));
        } else if (result.message) {
          toast.success(t(result.message));
        } else if (result.redirectTo) {
          toast.success(
            t(isSignUp ? "Account created successfully." : "Login successful."),
          );
        }
        return result;
      } catch (error) {
        console.error("Authentication request failed.", error);
        const errorMessage = "Something went wrong. Please try again.";
        toast.error(t(errorMessage));
        return { error: errorMessage };
      }
    },
    [isSignUp, t],
  );
  const [state, formAction, isPending] = useActionState(
    authAction,
    initialState
  );

  useEffect(() => {
    if (!state.redirectTo || hasNavigated.current) return;
    hasNavigated.current = true;
    router.replace(state.redirectTo);
  }, [router, state.redirectTo]);

  return (
    <form
      action={formAction}
      noValidate
      className="rounded-lg border border-border bg-card p-6 shadow-sm sm:p-8"
    >
      {isSignUp && returnTo && (
        <input type="hidden" name="returnTo" value={returnTo} />
      )}
      {state.error && (
        <div
          role="alert"
          className="mb-5 rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {t(state.error)}
        </div>
      )}
      {isSignUp && state.supportRequired && (
        <p className="-mt-3 mb-5 text-sm text-muted-foreground">
          <Link
            href="/support"
            className="font-medium text-foreground underline underline-offset-4 transition-colors hover:text-primary"
          >
            {t("Submit a support request")}
          </Link>
        </p>
      )}
      {state.message && (
        <div
          role="status"
          className="mb-5 rounded-md border border-primary/30 bg-primary/10 px-4 py-3 text-sm text-foreground"
        >
          {t(state.message)}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5">
        {isSignUp && (
          <div>
            <label
              htmlFor="auth-name"
              className="mono-label block text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground"
            >
              {t("FULL NAME")}
            </label>
            <input
              id="auth-name"
              name="name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              aria-invalid={Boolean(state.fieldErrors?.name)}
              placeholder={t("Ahmed Mostafa")}
              className="mt-2 h-11 w-full rounded-md border border-border bg-background/70 px-4 text-sm text-foreground placeholder:text-muted-foreground/80 focus:outline-none focus:ring-1 focus:ring-ring"
            />
            {state.fieldErrors?.name && (
              <p className="mt-1.5 text-xs text-destructive">
                {t(state.fieldErrors.name)}
              </p>
            )}
          </div>
        )}

        <div>
          <label
            htmlFor="auth-email"
            className="mono-label block text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground"
          >
            {t("EMAIL ADDRESS")}
          </label>
          <input
            id="auth-email"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={Boolean(state.fieldErrors?.email)}
            placeholder="you@example.com"
            className="mt-2 h-11 w-full rounded-md border border-border bg-background/70 px-4 text-sm text-foreground placeholder:text-muted-foreground/80 focus:outline-none focus:ring-1 focus:ring-ring"
          />
          {state.fieldErrors?.email && (
            <p className="mt-1.5 text-xs text-destructive">
              {t(state.fieldErrors.email)}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="auth-password"
            className="mono-label block text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground"
          >
            {t("PASSWORD")}
          </label>
          <div className="relative mt-2">
            <input
              id="auth-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete={isSignUp ? "new-password" : "current-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={Boolean(state.fieldErrors?.password)}
              placeholder={
                isSignUp
                  ? t("Create a password (min. 6 chars)")
                  : t("Enter your password")
              }
              className="h-11 w-full rounded-md border border-border bg-background/70 px-4 pe-11 text-sm text-foreground placeholder:text-muted-foreground/80 focus:outline-none focus:ring-1 focus:ring-ring"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={t(showPassword ? "Hide password" : "Show password")}
              className="absolute inset-y-0 end-0 flex items-center px-3 text-muted-foreground transition-colors hover:text-foreground"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
          {state.fieldErrors?.password && (
            <p className="mt-1.5 text-xs text-destructive">
              {t(state.fieldErrors.password)}
            </p>
          )}
        </div>
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="mt-7 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-primary px-6 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-background shadow-sm transition-colors hover:bg-foreground hover:text-primary-foreground disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span>
          {isPending
            ? isSignUp
              ? t("CREATING ACCOUNT...")
              : t("LOGGING IN...")
            : isSignUp
              ? t("CREATE ACCOUNT")
              : t("LOG IN")}
        </span>
        <ArrowRight className="h-4 w-4 rtl:-scale-x-100" />
      </button>

      <div className="mt-6 border-t border-border pt-5 text-center text-sm text-muted-foreground">
        {isSignUp ? (
          <>
            {t("Already have an account? ")}
            <Link
              href="/login"
              className="font-medium text-foreground underline underline-offset-4 transition-colors hover:text-primary"
            >
              {t("Log in")}
            </Link>
          </>
        ) : (
          <>
            {t("Don't have an account? ")}
            <Link
              href="/sign-up"
              className="font-medium text-foreground underline underline-offset-4 transition-colors hover:text-primary"
            >
              {t("Sign up now")}
            </Link>
          </>
        )}
      </div>
      {!isSignUp && (
        <p className="mt-4 text-center text-sm text-muted-foreground">
          {t("Account access issue? ")}
          <Link
            href="/support"
            className="font-medium text-foreground underline underline-offset-4 transition-colors hover:text-primary"
          >
            {t("Contact support")}
          </Link>
        </p>
      )}
    </form>
  );
}

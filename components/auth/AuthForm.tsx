"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Eye, EyeOff } from "lucide-react";

type AuthFormProps = {
  mode: "login" | "signup";
};

export default function AuthForm({ mode }: AuthFormProps) {
  const [showPassword, setShowPassword] = useState(false);
  const isSignUp = mode === "signup";

  return (
    <form className="rounded-lg border border-border bg-card p-6 shadow-sm sm:p-8">
      <div className="grid grid-cols-1 gap-5">
        {isSignUp && (
          <div>
            <label
              htmlFor="auth-name"
              className="mono-label block text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground"
            >
              FULL NAME
            </label>
            <input
              id="auth-name"
              name="name"
              type="text"
              required
              autoComplete="name"
              placeholder="Ahmed Mostafa"
              className="mt-2 h-11 w-full rounded-md border border-border bg-background/70 px-4 text-sm text-foreground placeholder:text-muted-foreground/80 focus:outline-none focus:ring-1 focus:ring-ring"
            />
          </div>
        )}

        <div>
          <label
            htmlFor="auth-email"
            className="mono-label block text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground"
          >
            EMAIL ADDRESS
          </label>
          <input
            id="auth-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            className="mt-2 h-11 w-full rounded-md border border-border bg-background/70 px-4 text-sm text-foreground placeholder:text-muted-foreground/80 focus:outline-none focus:ring-1 focus:ring-ring"
          />
        </div>

        <div>
          <label
            htmlFor="auth-password"
            className="mono-label block text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground"
          >
            PASSWORD
          </label>
          <div className="relative mt-2">
            <input
              id="auth-password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              minLength={6}
              autoComplete={isSignUp ? "new-password" : "current-password"}
              placeholder={isSignUp ? "Create a password (min. 6 chars)" : "Enter your password"}
              className="h-11 w-full rounded-md border border-border bg-background/70 px-4 pr-11 text-sm text-foreground placeholder:text-muted-foreground/80 focus:outline-none focus:ring-1 focus:ring-ring"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground transition-colors hover:text-foreground"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>

      <button
        type="submit"
        className="mt-7 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-primary px-6 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-background shadow-sm transition-colors hover:bg-foreground hover:text-primary-foreground"
      >
        <span>{isSignUp ? "CREATE ACCOUNT" : "LOG IN"}</span>
        <ArrowRight className="h-4 w-4" />
      </button>

      <div className="mt-6 border-t border-border pt-5 text-center text-sm text-muted-foreground">
        {isSignUp ? (
          <>
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-medium text-foreground underline underline-offset-4 transition-colors hover:text-primary"
            >
              Log in
            </Link>
          </>
        ) : (
          <>
            Don&apos;t have an account?{" "}
            <Link
              href="/sign-up"
              className="font-medium text-foreground underline underline-offset-4 transition-colors hover:text-primary"
            >
              Sign up
            </Link>
          </>
        )}
      </div>
    </form>
  );
}

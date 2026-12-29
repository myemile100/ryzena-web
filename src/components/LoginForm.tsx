"use client";

import React, { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Loader2, Mail, Lock, CheckCircle2, AlertCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { getSafeRedirectPath } from "@/lib/supabase/env";

interface LoginFormProps {
  isConfigured: boolean;
}

export function LoginForm({ isConfigured }: LoginFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = getSafeRedirectPath(searchParams.get("next"), "/admin");
  const errorParam = searchParams.get("error");
  const setupRequired = !isConfigured || searchParams.get("setup") === "required";

  const [mode, setMode] = useState<"password" | "magic">("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string>(
    errorParam === "unauthorized"
      ? "This account is not authorized to access Ryzena Admin."
      : errorParam === "auth_callback_failed"
      ? "Your sign-in link expired or is invalid. Please request a new one."
      : ""
  );
  const [magicSent, setMagicSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isConfigured) return;

    setLoading(true);
    setErrorMsg("");
    setMagicSent(false);

    try {
      const supabase = createClient();

      if (mode === "password") {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) {
          setErrorMsg(error.message);
          setLoading(false);
          return;
        }
        router.push(nextPath);
        router.refresh();
      } else {
        const { error } = await supabase.auth.signInWithOtp({
          email: email.trim(),
          options: {
            emailRedirectTo: `${window.location.origin}/auth/confirm?next=${encodeURIComponent(
              nextPath
            )}`,
          },
        });
        if (error) {
          setErrorMsg(error.message);
          setLoading(false);
          return;
        }
        setMagicSent(true);
        setLoading(false);
      }
    } catch {
      setErrorMsg("Unable to connect to Supabase Auth. Please check your configuration.");
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md border-t border-alabaster/[0.12] pt-8">
      {setupRequired && (
        <div
          role="status"
          className="mb-7 rounded-xl border border-cobalt/35 bg-cobalt/[0.06] p-4 text-xs leading-relaxed text-alabaster/90"
        >
          <p className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-cobalt">
            Supabase Setup Required
          </p>
          <p className="mt-1.5 text-stone">
            Add <code className="text-alabaster">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
            <code className="text-alabaster">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> to{" "}
            <code className="text-alabaster">.env.local</code>, then restart the server to sign in.
          </p>
        </div>
      )}

      {/* Mode Switcher */}
      <div className="mb-7 flex gap-6 border-b border-alabaster/[0.08] pb-3">
        <button
          type="button"
          onClick={() => {
            setMode("password");
            setMagicSent(false);
            setErrorMsg("");
          }}
          className={`font-mono-tech text-[11px] uppercase tracking-[0.16em] transition-colors ${
            mode === "password" ? "text-cobalt" : "text-muted hover:text-alabaster"
          }`}
        >
          Password
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("magic");
            setMagicSent(false);
            setErrorMsg("");
          }}
          className={`font-mono-tech text-[11px] uppercase tracking-[0.16em] transition-colors ${
            mode === "magic" ? "text-cobalt" : "text-muted hover:text-alabaster"
          }`}
        >
          Magic Link
        </button>
      </div>

      {magicSent ? (
        <div
          role="status"
          className="rounded-xl border border-cobalt/35 bg-cobalt/[0.06] p-5 text-sm text-alabaster"
        >
          <div className="flex items-center gap-2 font-medium text-cobalt">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            Check your inbox
          </div>
          <p className="mt-2 text-xs leading-relaxed text-stone">
            We sent a one-time sign-in link to <span className="text-alabaster">{email}</span>.
            Click the link to open Ryzena Admin.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label
              htmlFor="login-email"
              className="flex items-center gap-2 font-mono-tech text-[10px] uppercase tracking-[0.16em] text-stone"
            >
              <Mail className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              disabled={!isConfigured || loading}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="hello@ryzena.online"
              className="mt-2 w-full border-b border-alabaster/15 bg-transparent py-3 text-sm text-alabaster placeholder:text-muted focus:border-cobalt focus:outline-none disabled:opacity-50"
            />
          </div>

          {mode === "password" && (
            <div>
              <label
                htmlFor="login-password"
                className="flex items-center gap-2 font-mono-tech text-[10px] uppercase tracking-[0.16em] text-stone"
              >
                <Lock className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
                Password
              </label>
              <input
                id="login-password"
                type="password"
                required
                autoComplete="current-password"
                disabled={!isConfigured || loading}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="mt-2 w-full border-b border-alabaster/15 bg-transparent py-3 text-sm text-alabaster placeholder:text-muted focus:border-cobalt focus:outline-none disabled:opacity-50"
              />
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3.5 text-xs text-rose-300"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={!isConfigured || loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-alabaster px-6 py-3.5 text-sm font-semibold text-obsidian transition-colors hover:bg-cobalt disabled:opacity-45"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                {mode === "password" ? "Signing in..." : "Sending link..."}
              </>
            ) : (
              <>
                {mode === "password" ? "Sign in to Ryzena Admin" : "Send Magic Link"}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
}

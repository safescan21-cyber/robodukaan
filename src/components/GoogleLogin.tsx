"use client";

import { useEffect, useState } from "react";
import { useI18n } from "@/i18n/client";
import { getSupabase } from "@/lib/supabase-browser";
import { safeNextPath } from "@/lib/next-path";

// "Continue with Google" – shown only when Google login is switched on in the login server
// (deploy/vps-db/set-google-login.sh), so visitors never see a button that doesn't work.
let enabledCache: boolean | null = null;
async function googleEnabled() {
  if (enabledCache !== null) return enabledCache;
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/settings`, {
      headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY! },
    });
    enabledCache = res.ok ? Boolean((await res.json())?.external?.google) : false;
  } catch {
    enabledCache = false;
  }
  return enabledCache;
}

export function GoogleLogin() {
  const { t } = useI18n();
  const [on, setOn] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { let live = true; googleEnabled().then((v) => live && setOn(v)); return () => { live = false; }; }, []);
  if (!on) return null;

  async function go() {
    setBusy(true);
    setError(null);
    const { error } = await getSupabase().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}${safeNextPath()}`, queryParams: { prompt: "select_account" } },
    });
    if (error) { setError(error.message); setBusy(false); }
  }

  return (
    <div className="-mt-1 mb-5">
      <button type="button" onClick={go} disabled={busy}
        className="flex w-full items-center justify-center gap-3 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-sm ring-1 ring-slate-300 transition hover:bg-slate-50 hover:ring-slate-400 disabled:opacity-60">
        <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true">
          <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.3-.4-3.5z" />
          <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
          <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
          <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.2-.1-2.3-.4-3.5z" />
        </svg>
        {busy ? t("login.googleOpening") : t("login.google")}
      </button>
      {error && <p className="mt-2 rounded bg-red-50 p-2 text-xs text-red-700" role="alert">{error}</p>}
      <div className="mt-4 flex items-center gap-3 text-xs font-medium uppercase tracking-wider text-slate-400">
        <span className="h-px flex-1 bg-slate-200" />{t("login.orEmail")}<span className="h-px flex-1 bg-slate-200" />
      </div>
    </div>
  );
}

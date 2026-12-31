"use client";

import { track } from "@/lib/analytics";
import Link from "@/i18n/client";
import { useEffect, useRef, useState } from "react";
import { getSupabase } from "@/lib/supabase-browser";
import { postAsUser } from "@/lib/api-client";
import { BOARD_TYPES } from "@/lib/constants";
import { useAuth } from "./AuthProvider";
import { useI18n } from "@/i18n/client";

// Board type (index in BOARD_TYPES) → shop category with replacement parts, for "repair or replace".
const REPLACEMENT_CATEGORY: Record<number, string> = {
  0: "industrial-control-boards", 1: "smps-power-supplies", 2: "vfd-motor-drives", 3: "plc-io-modules",
  4: "industrial-control-boards", 5: "load-cells-weighing", 7: "smps-power-supplies",
};

const MAX_PHOTOS = 8;
const MAX_MB = 10;
const lower = (v: string) => v.trim().toLowerCase();
const field = "mt-1 w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100";

export function RepairForm() {
  const { ready, user, profile } = useAuth();
  const { t } = useI18n();
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [doneBoard, setDoneBoard] = useState(-1);
  const [doneAsGuest, setDoneAsGuest] = useState(false);
  // Email code check: visitors (and customers who type a different address) confirm the email is theirs
  // with a 6-digit code before the request goes out (api/email-code).
  const emailRef = useRef<HTMLInputElement>(null);
  const [codeToken, setCodeToken] = useState<string | null>(null);
  const [codeEmail, setCodeEmail] = useState("");
  const [code, setCode] = useState("");
  const [codeOk, setCodeOk] = useState(false);
  const [codeInfo, setCodeInfo] = useState<string | null>(null);

  const needsCode = (email: string) => !user || (email !== "" && lower(email) !== lower(user.email ?? ""));

  async function sendCode(email: string) {
    setProgress(t("repair.codeSending"));
    const res = await fetch("/api/email-code", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "send", email }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || !json.token) throw new Error(json.error || t("common.error"));
    setCodeToken(json.token);
    setCodeEmail(lower(email));
    setCode("");
    setCodeOk(false);
    setCodeInfo(t("repair.codeSent", { email: lower(email) }));
  }

  async function resendCode() {
    const email = emailRef.current?.value.trim() ?? "";
    if (!email) return setError(t("repair.codeNeedEmail"));
    setBusy(true);
    setError(null);
    try { await sendCode(email); } catch (err) { setError(err instanceof Error ? err.message : t("common.error")); }
    setBusy(false);
    setProgress(null);
  }

  useEffect(() => {
    const urls = files.map((f) => URL.createObjectURL(f));
    // eslint-disable-next-line react-hooks/set-state-in-effect -- previews follow the chosen files
    setPreviews(urls);
    return () => urls.forEach((u) => URL.revokeObjectURL(u));
  }, [files]);

  function addFiles(list: FileList | null) {
    if (!list) return;
    setError(null);
    const picked = Array.from(list).filter((f) => {
      if (!f.type.startsWith("image/")) { setError(t("repair.onlyPhotos")); return false; }
      if (f.size > MAX_MB * 1024 * 1024) { setError(t("repair.photoTooBig", { mb: MAX_MB })); return false; }
      return true;
    });
    setFiles((cur) => [...cur, ...picked].slice(0, MAX_PHOTOS));
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (files.length === 0) return setError(t("repair.needPhoto"));
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email") ?? "").trim();
    setBusy(true);
    setError(null);
    if (needsCode(email)) {
      try {
        if (!email) throw new Error(t("repair.codeNeedEmail"));
        // Step 1: email a code. Step 2: check the code the visitor typed. Only then upload and send.
        if (!codeToken || codeEmail !== lower(email)) {
          await sendCode(email);
          setBusy(false);
          setProgress(null);
          return;
        }
        if (!codeOk) {
          if (code.replace(/\D/g, "").length !== 6) throw new Error(t("repair.codeNeeded"));
          setProgress(t("repair.codeChecking"));
          const res = await fetch("/api/email-code", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "verify", email, token: codeToken, code }),
          });
          const json = await res.json().catch(() => ({}));
          if (!res.ok || !json.ok) throw new Error(json.error || t("common.error"));
          setCodeOk(true);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : t("common.error"));
        setBusy(false);
        setProgress(null);
        return;
      }
    }
    const supabase = getSupabase();
    const paths: string[] = [];
    // Logged-in customers upload into their own folder; visitors without an account into guest/
    // (they can add files there but not read or delete them – see update 032).
    const folder = user ? user.id : "guest";
    try {
      for (let i = 0; i < files.length; i++) {
        setProgress(t("repair.uploading", { n: i + 1, total: files.length }));
        const file = files[i];
        const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
        const path = `${folder}/${Date.now()}-${i}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
        const { error } = await supabase.storage.from("pcb-repairs").upload(path, file, { contentType: file.type, upsert: false });
        if (error) throw new Error(error.message);
        paths.push(path);
      }
      setProgress(t("repair.sending"));
      if (!user) {
        const res = await fetch("/api/repair/guest", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: String(f.get("name")).trim(),
            phone: String(f.get("phone")).trim(),
            email,
            email_token: codeToken,
            email_code: code,
            board_type: String(f.get("board_type")),
            device: String(f.get("device")).trim(),
            problem: String(f.get("problem")).trim(),
            quantity: Number(f.get("quantity")) || 1,
            photos: paths,
            urgent: f.get("urgent") === "on",
            wants_exchange: f.get("wants_exchange") === "on",
          }),
        });
        const json = await res.json().catch(() => ({}));
        // On failure the guest's uploads stay in the private guest/ folder (guests can't delete files).
        if (!res.ok || !json.request_number) {
          // Ask for the code again next time (it may have expired while the photos uploaded).
          setCodeOk(false);
          throw new Error(json.error || t("common.error"));
        }
        setDoneBoard(BOARD_TYPES.indexOf(String(f.get("board_type"))));
        setDoneAsGuest(true);
        setDone(json.request_number);
        track("repair_form_submit", { guest: true, board_type: String(f.get("board_type") ?? "") });
        setBusy(false);
        setProgress(null);
        return;
      }
      const { data, error } = await supabase
        .from("repair_requests")
        .insert({
          user_id: user.id,
          name: String(f.get("name")).trim(),
          phone: String(f.get("phone")).trim(),
          email: email || null,
          board_type: String(f.get("board_type")),
          device: String(f.get("device")).trim() || null,
          problem: String(f.get("problem")).trim(),
          quantity: Number(f.get("quantity")) || 1,
          photos: paths,
          // Only sent when ticked, so the form still works before migration 009 adds these columns.
          ...(f.get("urgent") === "on" ? { urgent: true } : {}),
          ...(f.get("wants_exchange") === "on" ? { wants_exchange: true } : {}),
        })
        .select("id, request_number")
        .single();
      if (error) throw new Error(error.message);
      await postAsUser("/api/email/repair", { requestId: data.id, kind: "received" });
      setDoneBoard(BOARD_TYPES.indexOf(String(f.get("board_type"))));
      setDoneAsGuest(false);
      setDone(data.request_number);
      track("repair_form_submit", { guest: false });
    } catch (err) {
      if (user && paths.length) await supabase.storage.from("pcb-repairs").remove(paths);
      setError(err instanceof Error ? err.message : t("common.error"));
    }
    setBusy(false);
    setProgress(null);
  }

  if (!ready) return <div className="h-64 animate-pulse rounded-md bg-slate-100" />;

  if (done) {
    return (
      <div className="rounded-md bg-white p-8 text-center ring-1 ring-slate-200">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-2xl text-emerald-700" aria-hidden="true">✓</div>
        <h3 className="mt-4 text-xl font-bold">{t("repair.sentTitle")}</h3>
        <p className="mt-2 text-slate-700">{t("repair.requestNumber")} <span className="font-mono font-bold">{done}</span></p>
        <p className="mt-1 text-sm text-slate-600">{t("repair.sentText")}</p>
        {REPLACEMENT_CATEGORY[doneBoard] && (
          // Repair or replace: if the machine must run today, point to new parts of the same kind.
          <p className="mx-auto mt-4 max-w-md rounded-md bg-amber-50 p-3 text-sm text-amber-900 ring-1 ring-amber-200">
            ⚡ {t("repair.replaceText")}{" "}
            <Link href={`/category/${REPLACEMENT_CATEGORY[doneBoard]}`} className="font-semibold underline">{t("repair.replaceLink")}</Link>
          </p>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {doneAsGuest
            ? <Link href={`/track?repair=${encodeURIComponent(done)}`} className="rounded-md bg-brand-600 px-5 py-2.5 font-semibold text-white hover:bg-brand-700">{t("repair.trackThis")}</Link>
            : <Link href="/account/repairs" className="rounded-md bg-brand-600 px-5 py-2.5 font-semibold text-white hover:bg-brand-700">{t("repair.trackMine")}</Link>}
          <button onClick={() => { setDone(null); setFiles([]); setCodeOk(false); setCodeToken(null); setCodeInfo(null); setCode(""); }} className="rounded-md px-5 py-2.5 font-semibold text-brand-700 ring-1 ring-brand-600 hover:bg-brand-50">{t("repair.another")}</button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5 rounded-md bg-white p-5 ring-1 ring-slate-200 sm:p-6">
      {!user && (
        <p className="rounded-md bg-slate-50 p-3 text-sm text-slate-700 ring-1 ring-slate-200">
          {t("repair.guestNote")}{" "}
          <Link href="/login?next=/pcb-repair" className="font-semibold text-brand-700 underline">{t("repair.guestLogin")}</Link>
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium">{t("form.yourName")} *<input name="name" required minLength={2} defaultValue={profile?.full_name ?? ""} className={field} /></label>
        <label className="text-sm font-medium">{t("form.mobileWhatsapp")} *<input name="phone" required type="tel" pattern="(\+?91)?[6-9][0-9]{9}" defaultValue={profile?.phone ?? ""} className={field} /></label>
        <label className="text-sm font-medium sm:col-span-2">{t("repair.emailForQuote")}{user ? "" : " *"}
          <input ref={emailRef} name="email" type="email" required={!user} defaultValue={user?.email ?? ""} className={field}
            onChange={(e) => { if (codeToken && lower(e.target.value) !== codeEmail) { setCodeToken(null); setCodeOk(false); setCodeInfo(null); } }} />
          {!user && <span className="mt-1 block text-xs font-normal text-slate-500">{t("repair.codeNote")}</span>}
        </label>
        <label className="text-sm font-medium">{t("repair.boardType")} *
          <select name="board_type" required defaultValue="" className={field}>
            <option value="" disabled>{t("common.select")}</option>
            {BOARD_TYPES.map((b, i) => <option key={b} value={b}>{t(`board.${i}`)}</option>)}
          </select>
        </label>
        <label className="text-sm font-medium">{t("form.quantity")}<input name="quantity" type="number" min={1} max={1000} defaultValue={1} className={field} /></label>
        <label className="text-sm font-medium sm:col-span-2">{t("repair.device")}<input name="device" placeholder={t("repair.devicePh")} className={field} /></label>
        <label className="text-sm font-medium sm:col-span-2">{t("repair.problem")} *
          <textarea name="problem" required minLength={5} maxLength={3000} rows={4} placeholder={t("repair.problemPh")} className={field} />
        </label>
      </div>

      <div>
        <p className="text-sm font-medium">{t("repair.photos")} * <span className="font-normal text-slate-500">{t("repair.photosHint", { max: MAX_PHOTOS })}</span></p>
        <div className="mt-2 flex flex-wrap gap-3">
          {previews.map((src, i) => (
            <div key={src} className="relative h-24 w-24 overflow-hidden rounded border border-slate-200">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={t("repair.photoN", { n: i + 1 })} className="h-full w-full object-cover" />
              <button type="button" onClick={() => setFiles((cur) => cur.filter((_, j) => j !== i))} className="absolute end-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-xs text-white" aria-label={t("repair.removePhoto", { n: i + 1 })}>✕</button>
            </div>
          ))}
          {files.length < MAX_PHOTOS && (
            <label className="flex h-24 w-24 cursor-pointer flex-col items-center justify-center rounded border-2 border-dashed border-slate-300 text-center text-xs text-slate-500 hover:border-brand-600 hover:text-brand-700">
              <span className="text-2xl" aria-hidden="true">📷</span>{t("repair.addPhotos")}
              <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
            </label>
          )}
        </div>
      </div>

      <div className="space-y-2 rounded-md bg-slate-50 p-3 text-sm ring-1 ring-slate-200">
        <label className="flex items-start gap-2">
          <input type="checkbox" name="urgent" className="mt-0.5 h-4 w-4 accent-red-600" />
          <span><b>🚨 {t("repair.urgent")}</b><span className="block text-xs text-slate-600">{t("repair.urgentHint")}</span></span>
        </label>
        <label className="flex items-start gap-2">
          <input type="checkbox" name="wants_exchange" className="mt-0.5 h-4 w-4 accent-brand-600" />
          <span><b>🔁 {t("repair.exchange")}</b><span className="block text-xs text-slate-600">{t("repair.exchangeHint")}</span></span>
        </label>
      </div>

      {codeToken && !codeOk && (
        <div className="space-y-2 rounded-md bg-sky-50 p-3 text-sm text-sky-900 ring-1 ring-sky-200">
          {codeInfo && <p role="status">{codeInfo}</p>}
          <label className="block font-medium">{t("repair.codeLabel")}
            <input value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} placeholder="123456"
              className={`${field} max-w-[10rem] font-mono text-lg tracking-[0.3em]`} />
          </label>
          <p className="text-xs text-sky-800">
            {t("repair.codeSpam")}{" "}
            <button type="button" onClick={resendCode} disabled={busy} className="font-semibold underline disabled:opacity-60">{t("repair.codeResend")}</button>
          </p>
        </div>
      )}
      {error && <p className="rounded bg-red-50 p-3 text-sm text-red-700" role="alert">{error}</p>}
      <button disabled={busy} className="w-full rounded-md bg-accent-500 px-4 py-3 font-bold uppercase tracking-wide text-white hover:bg-accent-600 disabled:opacity-60 sm:w-auto sm:px-10">
        {busy ? progress ?? t("common.sending") : codeToken && !codeOk ? t("repair.codeConfirm") : t("repair.send")}
      </button>
      <p className="text-xs text-slate-500">{t("repair.freeNote")}</p>
    </form>
  );
}

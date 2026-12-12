"use client";

import Link from "@/i18n/client";
import { useCart } from "./CartProvider";
import { useWishlist } from "./WishlistProvider";
import { useAuth } from "./AuthProvider";
import { formatINR } from "@/lib/format";
import { LogoutButton } from "./LogoutButton";
import { useI18n } from "@/i18n/client";

export function HeaderActions() {
  const { count, subtotal, ready } = useCart();
  const { count: wishCount } = useWishlist();
  const { user, profile, isAdmin } = useAuth();
  const { t } = useI18n();
  const firstName = profile?.full_name?.split(" ")[0] || user?.email?.split("@")[0];

  return (
    <div className="ml-auto flex items-center gap-0.5 sm:gap-3 lg:ml-0">
      <Link href={user ? "/account" : "/login"} aria-label={user ? t("account.my") : t("auth.loginOrRegister")} className="flex items-center gap-2 rounded-md px-1.5 py-1.5 hover:bg-white/30 sm:px-2">
        <svg viewBox="0 0 24 24" className="h-7 w-7 text-slate-900" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden="true">
          <circle cx="12" cy="8" r="4" />
          <path strokeLinecap="round" d="M4 21c0-4 3.6-7 8-7s8 3 8 7" />
        </svg>
        <span className="hidden text-left leading-tight md:block">
          <span className="block text-xs text-bhagwa-900">{user ? t("header.hello", { name: firstName ?? "" }) : t("header.helloSignIn")}</span>
          <span className="block text-sm font-semibold text-slate-900">{user ? t("account.my") : t("header.loginRegister")}</span>
        </span>
      </Link>
      {isAdmin && (
        <Link href="/admin" className="hidden rounded-md bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700 sm:block">
          Admin
        </Link>
      )}
      {user && (
        <LogoutButton
          icon={false}
          className="hidden rounded-md px-2 py-1.5 text-xs font-semibold text-bhagwa-900 ring-1 ring-bhagwa-900/30 hover:bg-red-50 hover:text-red-600 hover:ring-red-300 md:block"
        />
      )}
      <Link href="/wishlist" className="relative rounded-md p-1.5 hover:bg-white/30" aria-label={t("header.wishlistAria", { count: wishCount })}>
        <svg viewBox="0 0 24 24" className="h-7 w-7 text-slate-900" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden="true">
          <path strokeLinejoin="round" d="M12 20s-7-4.4-9.2-8.6C1.3 8.4 3 5 6.4 5c2 0 3.3 1.1 4.1 2.3h3C14.3 6.1 15.6 5 17.6 5 21 5 22.7 8.4 21.2 11.4 19 15.6 12 20 12 20Z" />
        </svg>
        {wishCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 min-w-5 rounded-full bg-red-600 px-1 text-center text-[11px] font-bold leading-5 text-white">{wishCount}</span>
        )}
      </Link>
      <Link href="/cart" className="flex items-center gap-2 rounded-md px-1.5 py-1.5 hover:bg-white/30 sm:px-2" aria-label={t("header.cartAria", { count })}>
        <span className="relative">
          <svg viewBox="0 0 24 24" className="h-7 w-7 text-slate-900" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 4h2l2.4 11.2a1 1 0 0 0 1 .8h9.2a1 1 0 0 0 1-.8L20 8H6.2M9 20h.01M17 20h.01" />
          </svg>
          {ready && count > 0 && (
            <span className="absolute -right-2 -top-1.5 min-w-5 rounded-full bg-brand-800 px-1 text-center text-[11px] font-bold leading-5 text-white">{count}</span>
          )}
        </span>
        <span className="hidden text-left leading-tight md:block">
          <span className="block text-xs text-bhagwa-900">{t("header.myCart")}</span>
          <span className="block text-sm font-semibold text-slate-900">{formatINR(ready ? subtotal : 0)}</span>
        </span>
      </Link>
    </div>
  );
}

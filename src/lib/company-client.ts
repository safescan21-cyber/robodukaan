"use client";

import { useEffect, useState } from "react";
import { getSupabase } from "./supabase-browser";
import { cleanCompany, DEFAULT_COMPANY, type Company } from "./company";

// Company details (Admin → Company details) for pages that run in the browser, e.g. the printable invoice.
export function useCompany(): Company {
  const [company, setCompany] = useState<Company>(DEFAULT_COMPANY);
  useEffect(() => {
    let live = true;
    getSupabase().from("site_content").select("value").eq("key", "company").maybeSingle()
      .then(({ data }) => { if (live) setCompany(cleanCompany(data?.value ?? {})); }, () => {});
    return () => { live = false; };
  }, []);
  return company;
}

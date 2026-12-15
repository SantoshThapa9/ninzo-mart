"use client";

import { createBrowserClient } from "@supabase/ssr";

let supabase;

export function createClient() {
  if (!supabase) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

    if (!url || !key) {
      throw new Error("Supabase URL and publishable key must be configured.");
    }

    supabase = createBrowserClient(url, key);
  }

  return supabase;
}

import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const requestedPath = requestUrl.searchParams.get("next") || "/products";
  let destination;
  try {
    destination = new URL(requestedPath, requestUrl);
  } catch {
    destination = new URL("/products", requestUrl);
  }
  const safeDestination =
    destination.origin === requestUrl.origin
      ? destination
      : new URL("/products", requestUrl);

  if (!code) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("error", "google");
    loginUrl.searchParams.set(
      "callbackUrl",
      `${safeDestination.pathname}${safeDestination.search}${safeDestination.hash}`,
    );
    return NextResponse.redirect(loginUrl);
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    console.error("Supabase auth callback failed:", error.message);
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("error", "auth");
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.redirect(safeDestination);
}

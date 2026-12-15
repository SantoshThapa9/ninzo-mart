import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";

export async function proxy(request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error("Supabase URL and publishable key must be configured.");
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
        for (const header of ["cache-control", "expires", "pragma"]) {
          const value = headers?.get(header);
          if (value) response.headers.set(header, value);
        }
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;
  const protectedRoutes = [
    "/checkout",
    "/orders",
    "/cart",
    "/profile",
    "/admin",
    "/seller/apply",
  ];
  const isSellerApplication = pathname === "/seller/apply";
  const isSellerRoute = pathname.startsWith("/seller") && !isSellerApplication;
  const isAdminRoute = pathname.startsWith("/admin");
  const isProtectedRoute =
    protectedRoutes.some((route) => pathname.startsWith(route)) ||
    isSellerRoute;

  if (!user && isProtectedRoute) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    if (isAdminRoute) loginUrl.searchParams.set("accountType", "admin");
    return NextResponse.redirect(loginUrl);
  }

  if (
    user &&
    (isProtectedRoute || pathname.startsWith("/api/"))
  ) {
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("account_type,is_suspended")
      .eq("id", user.id)
      .maybeSingle();
    if (profileError) {
      console.error("Failed to authorize marketplace route:", profileError.message);
      if (pathname.startsWith("/api/")) {
        return NextResponse.json({ error: "Account access could not be verified" }, { status: 500 });
      }
      return NextResponse.redirect(new URL("/login?error=account-check", request.url));
    }

    if (profile?.is_suspended) {
      if (pathname.startsWith("/api/")) {
        return NextResponse.json({ error: "This account is suspended" }, { status: 403 });
      }
      if (isProtectedRoute) {
        const loginUrl = new URL("/login", request.url);
        loginUrl.searchParams.set("error", "suspended");
        return NextResponse.redirect(loginUrl);
      }
    }

    if (isSellerRoute && profile?.account_type !== "seller") {
      return NextResponse.redirect(new URL("/products", request.url));
    }
    if (isAdminRoute) {
      if (profile?.account_type !== "admin") {
        return NextResponse.redirect(new URL("/products", request.url));
      }
    }
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};

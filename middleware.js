import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

// Routes that require authentication
const protectedRoutes = ["/checkout", "/orders", "/cart", "/profile"];

export default withAuth(
  function middleware(req) {
    // If user is authenticated, allow access
    if (req.nextauth.token) {
      return NextResponse.next();
    }

    // If user is not authenticated and trying to access protected route, redirect to login
    const path = req.nextUrl.pathname;
    if (protectedRoutes.some((route) => path.startsWith(route))) {
      return NextResponse.redirect(
        new URL(`/login?callbackUrl=${encodeURIComponent(path)}`, req.url),
      );
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => {
        // Allow access to login page even without token
        return true;
      },
    },
    pages: {
      signIn: "/login",
    },
  },
);

export const config = {
  matcher: ["/checkout", "/orders/:path*", "/cart", "/profile", "/login"],
};

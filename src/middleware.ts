// middleware.ts
import { type NextRequest, NextResponse } from "next/server";
import {
  getUserFromSession,
  updateUserSessionExpiration,
} from "./lib/auth/session-edge";
import { canAccessRoute, getRouteFromPath } from "./lib/auth/permissions/rbac";

const PROTECTED_ROUTES = [
  "/admin",
  "/admin/",
  "/journalist",
  "/journalist/",
  "/profile",
  "/news/edit",
  "/news/create",
];

const PUBLIC_ROUTES = ["/", "/news", "/news/", "/sign-in", "/sign-up"];

export async function middleware(request: NextRequest) {
  const response =
    (await authorizationMiddleware(request)) ?? NextResponse.next();

  await updateUserSessionExpiration({
    set: (key, value, options) => {
      response.cookies.set({ ...options, name: key, value });
    },
    get: (key) => request.cookies.get(key),
  });

  return response;
}

// Middleware to protect routes
async function authorizationMiddleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const user = await getUserFromSession(request.cookies);

  const isProtectedRoute = PROTECTED_ROUTES.some((route) =>
    pathname.startsWith(route)
  );
  const isAuthRoute = ["/sign-in", "/sign-up"].includes(pathname);

  if (isProtectedRoute && !user) {
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }

  if (isAuthRoute && user) {
    if (user.role === "admin") {
      return NextResponse.redirect(new URL("/admin", request.url));
    } else if (user.role === "journalist") {
      return NextResponse.redirect(new URL("/journalist", request.url));
    } else {
      return NextResponse.redirect(new URL("/profile", request.url));
    }
  }

  if (user) {
    const route = getRouteFromPath(pathname);
    const hasAccess = canAccessRoute(user.role, route);

    if (!hasAccess) {
      if (user.role === "admin") {
        return NextResponse.redirect(new URL("/admin", request.url));
      } else if (user.role === "journalist") {
        return NextResponse.redirect(new URL("/journalist", request.url));
      } else {
        return NextResponse.redirect(new URL("/", request.url));
      }
    }
  }

  return undefined;
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|assets).*)"],
};

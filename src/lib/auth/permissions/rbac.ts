import { UserRole } from "@/generated/prisma";

export const PERMISSIONS = {
  admin: [
    "manage:featured-news",
    "crud:journalists",
    "set:news-status",
    "manage:categories",
    "manage:tags",
    "read:news",
    "comment:news",
    "edit:own-profile",
  ],
  journalist: [
    "crud:own-news",
    "change:own-password",
    "manage:tags",
    "manage:categories",
    "read:news",
    "comment:news",
    "edit:own-profile",
  ],
  user: ["read:news", "comment:news", "edit:own-profile"],
};

export const ROUTE_PERMISSIONS: Record<string, string[]> = {
  "/admin": ["manage:featured-news"],
  "/admin/journalists": ["crud:journalists"],
  "/admin/news": ["set:news-status"],
  "/admin/categories": ["manage:categories"],
  "/admin/tags": ["manage:tags"],

  "/journalist": ["crud:own-news"],
  "/journalist/news": ["crud:own-news"],
  "/journalist/profile": ["edit:own-profile", "change:own-password"],
  "/journalist/tags": ["manage:tags"],

  "/profile": ["edit:own-profile"],
  "/news": ["read:news"],
};

export function hasPermission(userRole: UserRole, permission: string): boolean {
  return PERMISSIONS[userRole]?.includes(permission) || false;
}

export function canAccessRoute(userRole: UserRole, route: string): boolean {
  const requiredPermissions = ROUTE_PERMISSIONS[route] || [];

  if (requiredPermissions.length === 0) {
    return true;
  }

  return requiredPermissions.some((permission) =>
    hasPermission(userRole, permission)
  );
}

export function getRouteFromPath(path: string): string {
  if (path.startsWith("/news/")) {
    return "/news";
  }

  for (const route of Object.keys(ROUTE_PERMISSIONS)) {
    if (path.startsWith(route)) {
      return route;
    }
  }

  return path;
}

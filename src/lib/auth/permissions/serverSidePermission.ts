//serverSidePermission.ts
import { NextApiRequest, NextApiResponse } from "next";
import { getCurrentUser } from "../getCurrentUser";
import { hasPermission } from "./rbac";
import { UserRole } from "@/generated/prisma";

type NextApiHandler = (
  req: NextApiRequest,
  res: NextApiResponse
) => Promise<void> | void;

interface AuthOptions {
  requiredPermissions?: string[];
  requiredRoles?: UserRole[];
}

// API Middleware: Protect API routes with role and permission checks
export function withApiAuthorization(
  handler: NextApiHandler,
  options: AuthOptions = {}
) {
  return async (req: NextApiRequest, res: NextApiResponse) => {
    try {
      const user = await getCurrentUser({
        withFullUser: true,
        redirectIfNotFound: true,
      });

      if (!user) {
        return res
          .status(401)
          .json({ error: "Unauthorized: Authentication required" });
      }

      const { requiredRoles = [], requiredPermissions = [] } = options;

      if (requiredRoles.length > 0 && !requiredRoles.includes(user.role)) {
        return res.status(403).json({ error: "Forbidden: Insufficient role" });
      }

      if (
        requiredPermissions.length > 0 &&
        !requiredPermissions.some((p) => hasPermission(user.role, p))
      ) {
        return res
          .status(403)
          .json({ error: "Forbidden: Insufficient permissions" });
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (req as any).user = user;
      return handler(req, res);
    } catch (error) {
      console.error("Authorization error:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  };
}

export async function checkAuthorization(
  request: { cookies: { get: (name: string) => string | undefined } },
  options: AuthOptions = {}
): Promise<{
  authorized: boolean;
  user: { id: string; role: UserRole } | null;
  error?: string;
}> {
  try {
    const user = await getCurrentUser({
      withFullUser: true,
      redirectIfNotFound: true,
    });
    if (!user)
      return {
        authorized: false,
        user: null,
        error: "Authentication required",
      };

    const { requiredRoles = [], requiredPermissions = [] } = options;

    if (requiredRoles.length > 0 && !requiredRoles.includes(user.role)) {
      return { authorized: false, user, error: "Insufficient role" };
    }

    if (
      requiredPermissions.length > 0 &&
      !requiredPermissions.some((p) => hasPermission(user.role, p))
    ) {
      return { authorized: false, user, error: "Insufficient permissions" };
    }

    return { authorized: true, user };
  } catch (error) {
    console.error("Authorization check error:", error);
    return { authorized: false, user: null, error: "Internal server error" };
  }
}

// Resource Ownership Check
export async function checkResourceOwnership(
  userId: string,
  resourceOwnerId: string
): Promise<boolean> {
  return userId === resourceOwnerId;
}

// Hybrid RBAC + Ownership Logic for Resources
export async function authorizeResourceAction(
  user: { id: string; role: UserRole },
  resourceOwnerId: string,
  permission: string
): Promise<boolean> {
  if (user.role === "admin") return true;

  const hasRequiredPermission = hasPermission(user.role, permission);

  if (permission.includes(":own-")) {
    return hasRequiredPermission && user.id === resourceOwnerId;
  }

  return hasRequiredPermission;
}

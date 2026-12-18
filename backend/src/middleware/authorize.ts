import type { RequestHandler } from "express";
import { ApiError } from "../utils/api-error.js";

export function authorize(...requiredPermissions: string[]): RequestHandler {
  return (_request, response, next) => {
    const auth = response.locals.auth;
    if (auth?.status !== "ACTIVE") {
      next(new ApiError(403, "ACCOUNT_NOT_ACTIVE", "This account is awaiting approval or is unavailable."));
      return;
    }

    const granted = auth.permissionCodes;
    if (!requiredPermissions.every((permission) => granted.includes(permission))) {
      next(new ApiError(403, "FORBIDDEN", "You do not have permission to access this resource."));
      return;
    }

    next();
  };
}

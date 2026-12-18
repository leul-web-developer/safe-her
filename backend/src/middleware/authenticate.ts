import type { RequestHandler } from "express";
import { prisma } from "../config/database.js";
import { ApiError } from "../utils/api-error.js";
import { getSessionIdentity } from "../modules/auth/auth.service.js";

export const SESSION_COOKIE_NAME = "safeher_session";

export const authenticate: RequestHandler = async (request, response, next) => {
  const rawToken: unknown = request.cookies?.[SESSION_COOKIE_NAME];
  if (typeof rawToken !== "string" || rawToken.length < 32) {
    next(new ApiError(401, "AUTHENTICATION_REQUIRED", "Please sign in to continue."));
    return;
  }

  const identity = await getSessionIdentity(rawToken);
  if (!identity) {
    next(new ApiError(401, "SESSION_INVALID", "Please sign in to continue."));
    return;
  }

  response.locals.auth = identity.auth;

  if (Date.now() - identity.lastUsedAt.getTime() > 5 * 60 * 1000) {
    await prisma.authSession.update({
      where: { id: identity.sessionId },
      data: { lastUsedAt: new Date() },
    });
  }

  next();
};

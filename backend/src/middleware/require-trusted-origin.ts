import type { RequestHandler } from "express";
import { environment } from "../config/environment.js";
import { ApiError } from "../utils/api-error.js";

const trustedOrigin = new URL(environment.FRONTEND_URL).origin;

export const requireTrustedOrigin: RequestHandler = (request, _response, next) => {
  if (request.get("origin") !== trustedOrigin) {
    next(new ApiError(403, "UNTRUSTED_ORIGIN", "This request origin is not allowed."));
    return;
  }

  next();
};

import type { RequestHandler } from "express";
import { getCurrentUser } from "../auth/auth.service.js";
import { ApiError } from "../../utils/api-error.js";

export const getMe: RequestHandler = async (_request, response) => {
  const userId = response.locals.auth?.userId;
  if (!userId) {
    throw new ApiError(401, "AUTHENTICATION_REQUIRED", "Please sign in to continue.");
  }

  const user = await getCurrentUser(userId);
  response.status(200).json({ data: { user } });
};

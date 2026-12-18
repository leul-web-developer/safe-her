import type { ErrorRequestHandler } from "express";
import { ApiError } from "../utils/api-error.js";

type HttpError = Error & {
  status?: unknown;
  type?: unknown;
};

function isHttpError(error: unknown): error is HttpError {
  return error instanceof Error && "status" in error;
}

export const errorHandler: ErrorRequestHandler = (error: unknown, _request, response, _next) => {
  if (error instanceof ApiError) {
    response.status(error.status).json({
      error: {
        code: error.code,
        message: error.message,
        ...(error.details ? { details: error.details } : {}),
      },
    });
    return;
  }

  if (isHttpError(error) && error.status === 400 && error.type === "entity.parse.failed") {
    response.status(400).json({
      error: { code: "INVALID_JSON", message: "The request body must contain valid JSON." },
    });
    return;
  }

  if (isHttpError(error) && error.status === 413) {
    response.status(413).json({
      error: { code: "PAYLOAD_TOO_LARGE", message: "The request body exceeds the allowed size." },
    });
    return;
  }

  console.error("Unhandled API error:", error instanceof Error ? error.name : "UnknownError");
  response.status(500).json({
    error: { code: "INTERNAL_SERVER_ERROR", message: "An unexpected error occurred." },
  });
};

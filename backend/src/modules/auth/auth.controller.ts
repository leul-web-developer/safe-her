import type { CookieOptions, RequestHandler } from "express";
import { environment } from "../../config/environment.js";
import { SESSION_COOKIE_NAME } from "../../middleware/authenticate.js";
import {
  emailSchemaBody,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  tokenSchema,
} from "./auth.schema.js";
import * as authService from "./auth.service.js";

const cookieOptions: CookieOptions = {
  httpOnly: true,
  secure: environment.NODE_ENV === "production" || environment.SESSION_COOKIE_SAME_SITE === "none",
  sameSite: environment.SESSION_COOKIE_SAME_SITE,
  path: environment.API_PREFIX,
};

function requestBody<T>(schema: { parse(value: unknown): T }, value: unknown): T {
  return schema.parse(value);
}

export const authController = {
  register: (async (request, response) => {
    const body = requestBody(registerSchema, response.locals.validatedBody);
    await authService.register(body);
    response.status(201).json({
      data: {
        message: "Account created. Check your email to verify your address before signing in.",
      },
    });
  }) satisfies RequestHandler,

  resendVerification: (async (_request, response) => {
    const { email } = requestBody(emailSchemaBody, response.locals.validatedBody);
    await authService.resendVerification(email);
    response.status(202).json({
      data: { message: "If the account is awaiting verification, a verification email will be sent." },
    });
  }) satisfies RequestHandler,

  verifyEmail: (async (_request, response) => {
    const { token } = requestBody(tokenSchema, response.locals.validatedBody);
    await authService.verifyEmail(token);
    response.status(200).json({ data: { message: "Email verified. You can now sign in." } });
  }) satisfies RequestHandler,

  login: (async (request, response) => {
    const body = requestBody(loginSchema, response.locals.validatedBody);
    const session = await authService.login(body, request.get("user-agent"));
    response.cookie(SESSION_COOKIE_NAME, session.token, {
      ...cookieOptions,
      maxAge: session.maxAge,
    });
    response.status(200).json({ data: { user: session.user } });
  }) satisfies RequestHandler,

  logout: (async (request, response) => {
    const token = request.cookies?.[SESSION_COOKIE_NAME];
    await authService.logout(typeof token === "string" ? token : undefined);
    response.clearCookie(SESSION_COOKIE_NAME, cookieOptions);
    response.status(204).end();
  }) satisfies RequestHandler,

  forgotPassword: (async (_request, response) => {
    const { email } = requestBody(emailSchemaBody, response.locals.validatedBody);
    await authService.requestPasswordReset(email);
    response.status(202).json({
      data: { message: "If an eligible account exists, password-reset instructions will be sent." },
    });
  }) satisfies RequestHandler,

  resetPassword: (async (_request, response) => {
    const { token, password } = requestBody(resetPasswordSchema, response.locals.validatedBody);
    await authService.resetPassword(token, password);
    response.status(200).json({ data: { message: "Password reset. Sign in with your new password." } });
  }) satisfies RequestHandler,
};

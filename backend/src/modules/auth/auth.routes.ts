import { Router } from "express";
import { authRateLimiter } from "../../middleware/auth-rate-limiter.js";
import { requireTrustedOrigin } from "../../middleware/require-trusted-origin.js";
import { validateBody } from "../../middleware/validate.js";
import { authController } from "./auth.controller.js";
import {
  emailSchemaBody,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  tokenSchema,
} from "./auth.schema.js";

export const authRouter = Router();

authRouter.use(requireTrustedOrigin);
authRouter.post("/register", authRateLimiter, validateBody(registerSchema), authController.register);
authRouter.post("/resend-verification", authRateLimiter, validateBody(emailSchemaBody), authController.resendVerification);
authRouter.post("/verify-email", authRateLimiter, validateBody(tokenSchema), authController.verifyEmail);
authRouter.post("/login", authRateLimiter, validateBody(loginSchema), authController.login);
authRouter.post("/logout", authRateLimiter, authController.logout);
authRouter.post("/forgot-password", authRateLimiter, validateBody(emailSchemaBody), authController.forgotPassword);
authRouter.post("/reset-password", authRateLimiter, validateBody(resetPasswordSchema), authController.resetPassword);

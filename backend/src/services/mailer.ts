import nodemailer from "nodemailer";
import { environment } from "../config/environment.js";
import { ApiError } from "../utils/api-error.js";

export function ensureEmailConfigured(): void {
  const { SMTP_HOST, SMTP_FROM, SMTP_USER, SMTP_PASSWORD } = environment;
  if (!SMTP_HOST || !SMTP_FROM || Boolean(SMTP_USER) !== Boolean(SMTP_PASSWORD)) {
    throw new ApiError(503, "EMAIL_SERVICE_UNAVAILABLE", "Email delivery is not configured.");
  }
}

function getTransporter() {
  ensureEmailConfigured();
  const { SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASSWORD } = environment;
  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: SMTP_PORT,
    secure: SMTP_SECURE,
    ...(SMTP_USER && SMTP_PASSWORD ? { auth: { user: SMTP_USER, pass: SMTP_PASSWORD } } : {}),
  });
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character] ?? character;
  });
}

function linkFor(path: string, token: string): string {
  const link = new URL(path, environment.FRONTEND_URL);
  link.searchParams.set("token", token);
  return link.toString();
}

export async function sendVerificationEmail(email: string, fullName: string, token: string): Promise<void> {
  const transporter = getTransporter();
  const url = linkFor("/verify-email", token);
  const safeName = escapeHtml(fullName);
  await transporter.sendMail({
    from: environment.SMTP_FROM,
    to: email,
    subject: "Verify your SAFEHER email",
    text: `Hello ${fullName}, verify your SAFEHER account using this link: ${url}`,
    html: `<p>Hello ${safeName},</p><p>Verify your SAFEHER account:</p><p><a href="${url}">Verify email</a></p>`,
    disableFileAccess: true,
    disableUrlAccess: true,
  });
}

export async function sendPasswordResetEmail(email: string, fullName: string, token: string): Promise<void> {
  const transporter = getTransporter();
  const url = linkFor("/reset-password", token);
  const safeName = escapeHtml(fullName);
  await transporter.sendMail({
    from: environment.SMTP_FROM,
    to: email,
    subject: "Reset your SAFEHER password",
    text: `Hello ${fullName}, reset your SAFEHER password using this link: ${url}`,
    html: `<p>Hello ${safeName},</p><p>Use this link to reset your SAFEHER password:</p><p><a href="${url}">Reset password</a></p>`,
    disableFileAccess: true,
    disableUrlAccess: true,
  });
}

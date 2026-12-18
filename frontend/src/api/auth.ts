import { z } from "zod";
import { apiRequest, apiRequestVoid } from "./client";

export const registrationCategories = [
  "STUDENT",
  "SENIOR_STUDENT_MENTOR",
  "GRADUATE",
  "LECTURER",
  "WOMEN_ENTREPRENEUR",
  "UNIVERSITY_GENDER_AFFAIRS_OFFICER",
  "NGO_PARTNER",
] as const;

export const registrationCategoryLabels: Record<(typeof registrationCategories)[number], string> = {
  STUDENT: "Student",
  SENIOR_STUDENT_MENTOR: "Senior Student Mentor",
  GRADUATE: "Graduate",
  LECTURER: "Lecturer",
  WOMEN_ENTREPRENEUR: "Women Entrepreneur",
  UNIVERSITY_GENDER_AFFAIRS_OFFICER: "University Gender Affairs Officer (approval required)",
  NGO_PARTNER: "NGO Partner (approval required)",
};

const authenticatedUserSchema = z.object({
  id: z.string().uuid(),
  fullName: z.string(),
  email: z.string().email(),
  phoneNumber: z.string(),
  registrationCategory: z.string(),
  status: z.string(),
  emailVerifiedAt: z.string().datetime().nullable(),
  university: z.object({ id: z.string().uuid(), name: z.string() }),
  department: z.object({ id: z.string().uuid(), name: z.string() }),
  roles: z.array(z.string()),
  permissions: z.array(z.string()),
});

const userEnvelopeSchema = z.object({ data: z.object({ user: authenticatedUserSchema }) });
const messageEnvelopeSchema = z.object({ data: z.object({ message: z.string() }) });

export type AuthenticatedUser = z.infer<typeof authenticatedUserSchema>;
export type RegistrationCategory = (typeof registrationCategories)[number];
export type LoginInput = { email: string; password: string; rememberMe: boolean };
export type RegistrationInput = {
  fullName: string;
  email: string;
  phoneNumber: string;
  password: string;
  confirmPassword: string;
  university: string;
  department: string;
  category: RegistrationCategory;
  acceptTerms: true;
};

const json = (body: unknown): RequestInit => ({
  method: "POST",
  body: JSON.stringify(body),
});

export const authApi = {
  async login(input: LoginInput): Promise<AuthenticatedUser> {
    const result = await apiRequest("/auth/login", userEnvelopeSchema, json(input));
    return result.data.user;
  },

  async register(input: RegistrationInput): Promise<string> {
    const result = await apiRequest("/auth/register", messageEnvelopeSchema, json(input));
    return result.data.message;
  },

  async me(): Promise<AuthenticatedUser> {
    const result = await apiRequest("/users/me", userEnvelopeSchema);
    return result.data.user;
  },

  async logout(): Promise<void> {
    return apiRequestVoid("/auth/logout", { method: "POST" });
  },

  async resendVerification(email: string): Promise<string> {
    const result = await apiRequest("/auth/resend-verification", messageEnvelopeSchema, json({ email }));
    return result.data.message;
  },

  async verifyEmail(token: string): Promise<string> {
    const result = await apiRequest("/auth/verify-email", messageEnvelopeSchema, json({ token }));
    return result.data.message;
  },

  async forgotPassword(email: string): Promise<string> {
    const result = await apiRequest("/auth/forgot-password", messageEnvelopeSchema, json({ email }));
    return result.data.message;
  },

  async resetPassword(token: string, password: string, confirmPassword: string): Promise<string> {
    const result = await apiRequest(
      "/auth/reset-password",
      messageEnvelopeSchema,
      json({ token, password, confirmPassword }),
    );
    return result.data.message;
  },
};

export const loginFormSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
  rememberMe: z.boolean(),
});

export const strongPasswordSchema = z
  .string()
  .min(12, "Use at least 12 characters.")
  .max(128, "Use no more than 128 characters.")
  .regex(/[a-z]/, "Include a lowercase letter.")
  .regex(/[A-Z]/, "Include an uppercase letter.")
  .regex(/[0-9]/, "Include a number.")
  .regex(/[^A-Za-z0-9]/, "Include a symbol.");

export const registrationFormSchema = z
  .object({
    fullName: z.string().trim().min(2, "Enter your full name.").max(160),
    email: z.string().trim().email("Enter a valid email address.").max(320),
    phoneNumber: z.string().trim().regex(/^[+0-9][0-9\s()-]{6,19}$/, "Enter a valid phone number."),
    password: strongPasswordSchema,
    confirmPassword: z.string(),
    university: z.string().trim().min(2, "Enter your university.").max(200),
    department: z.string().trim().min(2, "Enter your department.").max(160),
    category: z.enum(registrationCategories),
    acceptTerms: z.literal(true, { error: "Accept the terms and privacy policy to continue." }),
  })
  .refine((value) => value.password === value.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

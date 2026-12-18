import { z } from "zod";

export const registrationCategorySchema = z.enum([
  "STUDENT",
  "SENIOR_STUDENT_MENTOR",
  "GRADUATE",
  "LECTURER",
  "WOMEN_ENTREPRENEUR",
  "UNIVERSITY_GENDER_AFFAIRS_OFFICER",
  "NGO_PARTNER",
]);

const emailSchema = z.string().trim().email().max(320).transform((email) => email.toLowerCase());
const passwordSchema = z
  .string()
  .min(12, "Password must be at least 12 characters.")
  .max(128, "Password must be no more than 128 characters.")
  .regex(/[a-z]/, "Password must include a lowercase letter.")
  .regex(/[A-Z]/, "Password must include an uppercase letter.")
  .regex(/[0-9]/, "Password must include a number.")
  .regex(/[^A-Za-z0-9]/, "Password must include a symbol.");
const institutionNameSchema = z.string().trim().min(2).max(200);

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(2).max(160),
    email: emailSchema,
    phoneNumber: z.string().trim().regex(/^[+0-9][0-9\s()-]{6,19}$/),
    password: passwordSchema,
    confirmPassword: z.string(),
    university: institutionNameSchema,
    department: z.string().trim().min(2).max(160),
    category: registrationCategorySchema,
    acceptTerms: z.literal(true),
  })
  .strict()
  .refine((value) => value.password === value.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const loginSchema = z
  .object({
    email: emailSchema,
    password: z.string().min(1).max(128),
    rememberMe: z.boolean().default(false),
  })
  .strict();

export const emailSchemaBody = z.object({ email: emailSchema }).strict();
export const tokenSchema = z.object({ token: z.string().min(32).max(128) }).strict();
export const resetPasswordSchema = tokenSchema
  .extend({
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .strict()
  .refine((value) => value.password === value.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

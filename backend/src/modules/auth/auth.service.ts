import { createHash, randomBytes } from "node:crypto";
import argon2 from "argon2";
import { Prisma, RegistrationCategory, UserStatus } from "@prisma/client";
import { prisma } from "../../config/database.js";
import type { AuthenticatedUser, AuthContext } from "../../types/auth.js";
import { ApiError } from "../../utils/api-error.js";
import {
  ensureEmailConfigured,
  sendPasswordResetEmail,
  sendVerificationEmail,
} from "../../services/mailer.js";
import type { LoginInput, RegisterInput } from "./auth.schema.js";

const HASH_OPTIONS = {
  type: argon2.argon2id,
  memoryCost: 19_456,
  timeCost: 2,
  parallelism: 1,
};
const VERIFICATION_LIFETIME_MS = 24 * 60 * 60 * 1000;
const RESET_LIFETIME_MS = 60 * 60 * 1000;
const SHORT_SESSION_LIFETIME_MS = 12 * 60 * 60 * 1000;
const REMEMBERED_SESSION_LIFETIME_MS = 30 * 24 * 60 * 60 * 1000;
let dummyPasswordHash: Promise<string> | undefined;

const userAuthorizationInclude = {
  university: { select: { id: true, name: true } },
  department: { select: { id: true, name: true } },
  roles: {
    include: {
      role: {
        include: {
          permissions: { include: { permission: { select: { code: true } } } },
        },
      },
    },
  },
} satisfies Prisma.UserInclude;

const sessionCategoryRoles: Record<RegistrationCategory, string> = {
  STUDENT: "STUDENT",
  SENIOR_STUDENT_MENTOR: "SENIOR_STUDENT_MENTOR",
  GRADUATE: "GRADUATE",
  LECTURER: "LECTURER",
  WOMEN_ENTREPRENEUR: "WOMEN_ENTREPRENEUR",
  UNIVERSITY_GENDER_AFFAIRS_OFFICER: "GENDER_AFFAIRS_OFFICER",
  NGO_PARTNER: "NGO_PARTNER",
};

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function createToken(): string {
  return randomBytes(32).toString("base64url");
}

function getDummyPasswordHash(): Promise<string> {
  dummyPasswordHash ??= argon2.hash("SAFEHER_INVALID_ACCOUNT_DUMMY_PASSWORD", HASH_OPTIONS);
  return dummyPasswordHash;
}

function normalizeInstitutionName(value: string): string {
  return value.normalize("NFKC").trim().replace(/\s+/g, " ").toLocaleLowerCase("en");
}

function requiresInstitutionalApproval(category: RegistrationCategory): boolean {
  return (
    category === "UNIVERSITY_GENDER_AFFAIRS_OFFICER" ||
    category === "NGO_PARTNER"
  );
}

function isEmailUniqueConflict(error: unknown): boolean {
  if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== "P2002") {
    return false;
  }
  const target = error.meta?.target;
  return Array.isArray(target)
    ? target.includes("email")
    : typeof target === "string" && target.toLowerCase().includes("email");
}

function makeAuthenticatedUser(
  user: Prisma.UserGetPayload<{ include: typeof userAuthorizationInclude }>,
): AuthenticatedUser {
  const roles = user.roles.map(({ role }) => role.code);
  const permissions = [
    ...new Set(
      user.roles.flatMap(({ role }) =>
        role.permissions.map(({ permission }) => permission.code),
      ),
    ),
  ];

  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    phoneNumber: user.phoneNumber,
    registrationCategory: user.registrationCategory,
    status: user.status,
    emailVerifiedAt: user.emailVerifiedAt?.toISOString() ?? null,
    university: user.university,
    department: user.department,
    roles,
    permissions,
  };
}

export async function register(input: RegisterInput): Promise<void> {
  ensureEmailConfigured();

  const existingUser = await prisma.user.findUnique({ where: { email: input.email }, select: { id: true } });
  if (existingUser) {
    throw new ApiError(409, "EMAIL_ALREADY_REGISTERED", "An account with this email already exists.");
  }

  const passwordHash = await argon2.hash(input.password, HASH_OPTIONS);
  const token = createToken();
  const expiresAt = new Date(Date.now() + VERIFICATION_LIFETIME_MS);

  let createdUser: { id: string; email: string; fullName: string };
  try {
    createdUser = await prisma.$transaction(async (transaction) => {
      const university = await transaction.university.upsert({
        where: { normalizedName: normalizeInstitutionName(input.university) },
        update: {},
        create: {
          name: input.university,
          normalizedName: normalizeInstitutionName(input.university),
        },
      });
      const department = await transaction.department.upsert({
        where: {
          universityId_normalizedName: {
            universityId: university.id,
            normalizedName: normalizeInstitutionName(input.department),
          },
        },
        update: {},
        create: {
          universityId: university.id,
          name: input.department,
          normalizedName: normalizeInstitutionName(input.department),
        },
      });
      const role = await transaction.role.findUnique({
        where: { code: sessionCategoryRoles[input.category] },
        select: { id: true },
      });

      if (!role) {
        throw new ApiError(503, "ROLE_CONFIGURATION_UNAVAILABLE", "Registration is temporarily unavailable.");
      }

      const user = await transaction.user.create({
        data: {
          fullName: input.fullName,
          email: input.email,
          phoneNumber: input.phoneNumber,
          passwordHash,
          registrationCategory: input.category,
          universityId: university.id,
          departmentId: department.id,
          roles: { create: { roleId: role.id } },
        },
        select: { id: true, email: true, fullName: true },
      });

      await transaction.emailVerificationToken.create({
        data: { userId: user.id, tokenHash: hashToken(token), expiresAt },
      });
      await transaction.auditLog.create({
        data: { actorId: user.id, eventCode: "AUTH_REGISTERED" },
      });

      return user;
    });
  } catch (error) {
    if (isEmailUniqueConflict(error)) {
      throw new ApiError(409, "EMAIL_ALREADY_REGISTERED", "An account with this email already exists.");
    }
    throw error;
  }

  try {
    await sendVerificationEmail(createdUser.email, createdUser.fullName, token);
  } catch (error) {
    console.error("Verification email delivery failed:", error instanceof Error ? error.name : "UnknownError");
    throw new ApiError(
      503,
      "VERIFICATION_EMAIL_UNAVAILABLE",
      "Your account is registered but email delivery failed. Request another verification email to continue.",
    );
  }
}

export async function resendVerification(email: string): Promise<void> {
  ensureEmailConfigured();
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, email: true, fullName: true, status: true },
  });
  if (!user || user.status !== UserStatus.PENDING_EMAIL) return;

  const token = createToken();
  await prisma.$transaction(async (transaction) => {
    await transaction.emailVerificationToken.updateMany({
      where: { userId: user.id, consumedAt: null },
      data: { consumedAt: new Date() },
    });
    await transaction.emailVerificationToken.create({
      data: {
        userId: user.id,
        tokenHash: hashToken(token),
        expiresAt: new Date(Date.now() + VERIFICATION_LIFETIME_MS),
      },
    });
  });

  try {
    await sendVerificationEmail(user.email, user.fullName, token);
  } catch (error) {
    console.error("Verification email delivery failed:", error instanceof Error ? error.name : "UnknownError");
  }
}

export async function verifyEmail(token: string): Promise<void> {
  const now = new Date();
  await prisma.$transaction(async (transaction) => {
    const record = await transaction.emailVerificationToken.findUnique({
      where: { tokenHash: hashToken(token) },
      include: { user: { select: { id: true, registrationCategory: true, status: true } } },
    });
    if (
      !record ||
      record.consumedAt ||
      record.expiresAt <= now ||
      record.user.status !== UserStatus.PENDING_EMAIL
    ) {
      throw new ApiError(400, "VERIFICATION_TOKEN_INVALID", "This verification link is invalid or expired.");
    }

    const claim = await transaction.emailVerificationToken.updateMany({
      where: { id: record.id, consumedAt: null, expiresAt: { gt: now } },
      data: { consumedAt: now },
    });
    if (claim.count !== 1) {
      throw new ApiError(400, "VERIFICATION_TOKEN_INVALID", "This verification link is invalid or expired.");
    }

    const status = requiresInstitutionalApproval(record.user.registrationCategory)
      ? UserStatus.PENDING_APPROVAL
      : UserStatus.ACTIVE;
    await transaction.user.update({
      where: { id: record.user.id },
      data: { emailVerifiedAt: now, status },
    });
    await transaction.auditLog.create({
      data: { actorId: record.user.id, eventCode: "AUTH_EMAIL_VERIFIED" },
    });
  });
}

export async function login(
  input: LoginInput,
  userAgent?: string,
): Promise<{ token: string; maxAge: number; user: AuthenticatedUser }> {
  const user = await prisma.user.findUnique({
    where: { email: input.email },
    select: { id: true, passwordHash: true, emailVerifiedAt: true, status: true },
  });
  const hashToVerify = user?.passwordHash ?? (await getDummyPasswordHash());
  const passwordMatches = await argon2.verify(hashToVerify, input.password);
  if (!user || !passwordMatches) {
    throw new ApiError(401, "INVALID_CREDENTIALS", "Email or password is incorrect.");
  }
  if (!user.emailVerifiedAt || user.status === UserStatus.PENDING_EMAIL) {
    throw new ApiError(403, "EMAIL_NOT_VERIFIED", "Verify your email before signing in.");
  }
  if (user.status === UserStatus.SUSPENDED) {
    throw new ApiError(403, "ACCOUNT_UNAVAILABLE", "This account is currently unavailable.");
  }

  const token = createToken();
  const maxAge = input.rememberMe ? REMEMBERED_SESSION_LIFETIME_MS : SHORT_SESSION_LIFETIME_MS;
  await prisma.$transaction([
    prisma.authSession.create({
      data: {
        userId: user.id,
        tokenHash: hashToken(token),
        expiresAt: new Date(Date.now() + maxAge),
        userAgent: userAgent?.slice(0, 256),
      },
    }),
    prisma.auditLog.create({
      data: { actorId: user.id, eventCode: "AUTH_LOGIN_SUCCEEDED" },
    }),
  ]);

  return { token, maxAge, user: await getCurrentUser(user.id) };
}

export async function logout(token: string | undefined): Promise<void> {
  if (!token) return;
  const tokenHash = hashToken(token);
  const session = await prisma.authSession.findUnique({
    where: { tokenHash },
    select: { id: true, userId: true, revokedAt: true },
  });
  if (!session || session.revokedAt) return;

  await prisma.$transaction([
    prisma.authSession.update({
      where: { id: session.id },
      data: { revokedAt: new Date() },
    }),
    prisma.auditLog.create({
      data: { actorId: session.userId, eventCode: "AUTH_LOGOUT_SUCCEEDED" },
    }),
  ]);
}

export async function requestPasswordReset(email: string): Promise<void> {
  ensureEmailConfigured();
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, email: true, fullName: true, status: true, emailVerifiedAt: true },
  });
  if (!user || !user.emailVerifiedAt || user.status === UserStatus.SUSPENDED) return;

  const token = createToken();
  await prisma.$transaction(async (transaction) => {
    await transaction.passwordResetToken.updateMany({
      where: { userId: user.id, consumedAt: null },
      data: { consumedAt: new Date() },
    });
    await transaction.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash: hashToken(token),
        expiresAt: new Date(Date.now() + RESET_LIFETIME_MS),
      },
    });
  });

  try {
    await sendPasswordResetEmail(user.email, user.fullName, token);
  } catch (error) {
    console.error("Password-reset email delivery failed:", error instanceof Error ? error.name : "UnknownError");
  }
}

export async function resetPassword(token: string, password: string): Promise<void> {
  const tokenHash = hashToken(token);
  const now = new Date();
  const record = await prisma.passwordResetToken.findUnique({
    where: { tokenHash },
    select: { id: true, userId: true, consumedAt: true, expiresAt: true },
  });
  if (!record || record.consumedAt || record.expiresAt <= now) {
    throw new ApiError(400, "RESET_TOKEN_INVALID", "This password-reset link is invalid or expired.");
  }

  const passwordHash = await argon2.hash(password, HASH_OPTIONS);
  await prisma.$transaction(async (transaction) => {
    const claim = await transaction.passwordResetToken.updateMany({
      where: { id: record.id, consumedAt: null, expiresAt: { gt: now } },
      data: { consumedAt: now },
    });
    if (claim.count !== 1) {
      throw new ApiError(400, "RESET_TOKEN_INVALID", "This password-reset link is invalid or expired.");
    }

    await transaction.user.update({ where: { id: record.userId }, data: { passwordHash } });
    await transaction.authSession.updateMany({
      where: { userId: record.userId, revokedAt: null },
      data: { revokedAt: now },
    });
    await transaction.auditLog.create({
      data: { actorId: record.userId, eventCode: "AUTH_PASSWORD_RESET" },
    });
  });
}

export async function getCurrentUser(userId: string): Promise<AuthenticatedUser> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: userAuthorizationInclude,
  });
  if (!user) {
    throw new ApiError(401, "AUTHENTICATION_REQUIRED", "Please sign in to continue.");
  }
  return makeAuthenticatedUser(user);
}

export async function getSessionIdentity(
  token: string,
): Promise<{ auth: AuthContext; sessionId: string; lastUsedAt: Date } | null> {
  const session = await prisma.authSession.findUnique({
    where: { tokenHash: hashToken(token) },
    include: {
      user: {
        select: {
          id: true,
          status: true,
          roles: {
            select: {
              role: {
                select: {
                  code: true,
                  permissions: {
                    select: { permission: { select: { code: true } } },
                  },
                },
              },
            },
          },
        },
      },
    },
  });
  if (
    !session ||
    session.revokedAt ||
    session.expiresAt <= new Date() ||
    session.user.status === UserStatus.PENDING_EMAIL ||
    session.user.status === UserStatus.SUSPENDED
  ) {
    return null;
  }

  return {
    sessionId: session.id,
    lastUsedAt: session.lastUsedAt,
    auth: {
      userId: session.user.id,
      status: session.user.status,
      roleCodes: session.user.roles.map(({ role }) => role.code),
      permissionCodes: [
        ...new Set(
          session.user.roles.flatMap(({ role }) =>
            role.permissions.map(({ permission }) => permission.code),
          ),
        ),
      ],
    },
  };
}

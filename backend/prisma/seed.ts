import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const permissions = [
  ["profile:read:self", "Read the authenticated user's own profile."],
  ["profile:update:self", "Update the authenticated user's own profile."],
  ["dashboard:student:read", "Access the student dashboard."],
  ["dashboard:mentor:read", "Access the senior mentor dashboard."],
  ["dashboard:graduate:read", "Access the graduate dashboard."],
  ["dashboard:lecturer:read", "Access the lecturer dashboard."],
  ["dashboard:entrepreneur:read", "Access the entrepreneur dashboard."],
  ["dashboard:caseworker:read", "Access the caseworker dashboard."],
  ["dashboard:university_admin:read", "Access university-level administration."],
  ["dashboard:government:read", "Access approved national aggregate indicators."],
  ["dashboard:super_admin:read", "Access platform administration."],
  ["dashboard:gender_affairs:read", "Access approved gender-affairs workspace."],
  ["dashboard:ngo_partner:read", "Access approved NGO partner workspace."],
  ["analytics:university:read", "Read approved university-level aggregates."],
  ["analytics:national:read", "Read approved national-level aggregates."],
  ["protection:assigned:read", "Read only assigned protection cases."],
  ["protection:assigned:manage", "Manage referrals and follow-up for assigned cases."],
  ["platform:users:manage", "Manage platform user accounts."],
  ["platform:roles:manage", "Manage role and permission assignments."],
  ["platform:institutions:manage", "Manage institutions."],
  ["platform:audit:read", "Read non-content security audit events."],
] as const;

const roles: ReadonlyArray<readonly [string, string, readonly string[]]> = [
  ["MEMBER", "SafeHer member", ["profile:read:self", "profile:update:self"]],
  ["STUDENT", "Student", ["profile:read:self", "profile:update:self", "dashboard:student:read"]],
  ["SENIOR_STUDENT_MENTOR", "Senior student mentor", ["profile:read:self", "profile:update:self", "dashboard:mentor:read"]],
  ["GRADUATE", "Graduate", ["profile:read:self", "profile:update:self", "dashboard:graduate:read"]],
  ["LECTURER", "Lecturer", ["profile:read:self", "profile:update:self", "dashboard:lecturer:read"]],
  ["WOMEN_ENTREPRENEUR", "Women entrepreneur", ["profile:read:self", "profile:update:self", "dashboard:entrepreneur:read"]],
  ["GENDER_AFFAIRS_OFFICER", "University gender affairs officer", ["profile:read:self", "profile:update:self", "dashboard:gender_affairs:read"]],
  ["NGO_PARTNER", "NGO partner", ["profile:read:self", "profile:update:self", "dashboard:ngo_partner:read"]],
  ["CASEWORKER", "Caseworker", ["profile:read:self", "profile:update:self", "dashboard:caseworker:read", "protection:assigned:read", "protection:assigned:manage"]],
  ["UNIVERSITY_ADMIN", "University administrator", ["profile:read:self", "profile:update:self", "dashboard:university_admin:read", "analytics:university:read"]],
  ["GOVERNMENT_OFFICER", "Government officer", ["profile:read:self", "profile:update:self", "dashboard:government:read", "analytics:national:read"]],
  ["SUPER_ADMIN", "Super administrator", ["profile:read:self", "profile:update:self", "dashboard:super_admin:read", "platform:users:manage", "platform:roles:manage", "platform:institutions:manage", "platform:audit:read"]],
];

async function seed(): Promise<void> {
  await prisma.$transaction(async (transaction) => {
    for (const [code, description] of permissions) {
      await transaction.permission.upsert({
        where: { code },
        update: { description },
        create: { code, description },
      });
    }

    for (const [code, displayName, permissionCodes] of roles) {
      const role = await transaction.role.upsert({
        where: { code },
        update: { displayName },
        create: { code, displayName },
      });
      const rolePermissions = await transaction.permission.findMany({
        where: { code: { in: [...permissionCodes] } },
        select: { id: true },
      });

      await transaction.rolePermission.createMany({
        data: rolePermissions.map(({ id }) => ({ roleId: role.id, permissionId: id })),
        skipDuplicates: true,
      });
    }
  });
}

seed()
  .catch((error: unknown) => {
    console.error("Permission seed failed:", error instanceof Error ? error.name : "UnknownError");
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());

import { describe, expect, it } from "vitest";
import type { AuthenticatedUser } from "../api/auth";
import { getDashboardDefinition } from "./Dashboard";

const userFixture = (
  roles: string[],
  permissions: string[],
  status = "ACTIVE",
): AuthenticatedUser => ({
  id: "c1c6b75a-0f7d-4c64-a4a1-e43a9fb0b4a1",
  fullName: "Example Member",
  email: "member@example.test",
  phoneNumber: "+251911000000",
  registrationCategory: "STUDENT",
  status,
  emailVerifiedAt: "2026-01-01T00:00:00.000Z",
  university: { id: "bbe02e9b-0b32-49c3-b0d8-cce00c77a721", name: "Example University" },
  department: { id: "bb090cf3-3cd1-4c43-b221-57a6f36e0226", name: "Computer Science" },
  roles,
  permissions,
});

describe("role dashboard visibility", () => {
  it("shows assigned protection-case navigation only to caseworkers", () => {
    const caseworker = getDashboardDefinition(userFixture(["CASEWORKER"], ["dashboard:caseworker:read"]));
    const universityAdmin = getDashboardDefinition(userFixture(["UNIVERSITY_ADMIN"], ["dashboard:university_admin:read"]));

    expect(caseworker.sections.map(({ id }) => id)).toContain("assigned-cases");
    expect(universityAdmin.sections.map(({ id }) => id)).not.toContain("assigned-cases");
  });

  it("holds institutional accounts at the approval screen even when their role is assigned", () => {
    const pending = getDashboardDefinition(userFixture(
      ["UNIVERSITY_ADMIN"],
      ["dashboard:university_admin:read"],
      "PENDING_APPROVAL",
    ));

    expect(pending.sections).toEqual([]);
    expect(pending.title).toBe("Institutional account review");
  });

  it("does not grant a role dashboard from a role assignment without its permission", () => {
    const user = getDashboardDefinition(userFixture(["CASEWORKER"], []));

    expect(user.sections).toEqual([]);
    expect(user.title).toBe("Member dashboard");
  });
});

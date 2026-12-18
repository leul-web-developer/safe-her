import { afterEach, describe, expect, it, vi } from "vitest";
import { authApi, registrationFormSchema } from "./auth";

describe("authentication API client", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("uses credentialed HTTP-only cookie sessions and returns the user", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          data: {
            user: {
              id: "c1c6b75a-0f7d-4c64-a4a1-e43a9fb0b4a1",
              fullName: "Example Member",
              email: "member@example.test",
              phoneNumber: "+251911000000",
              registrationCategory: "STUDENT",
              status: "ACTIVE",
              emailVerifiedAt: "2026-01-01T00:00:00.000Z",
              university: { id: "bbe02e9b-0b32-49c3-b0d8-cce00c77a721", name: "Example University" },
              department: { id: "bb090cf3-3cd1-4c43-b221-57a6f36e0226", name: "Computer Science" },
              roles: ["STUDENT"],
              permissions: ["dashboard:student:read"],
            },
          },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      authApi.login({ email: "member@example.test", password: "A_secure_password1!", rememberMe: false }),
    ).resolves.toMatchObject({ roles: ["STUDENT"] });
    expect(fetchMock.mock.calls[0]?.[1]).toMatchObject({ credentials: "include" });
  });

  it("rejects weak passwords and terms not accepted before registration", () => {
    const result = registrationFormSchema.safeParse({
      fullName: "Example Member",
      email: "member@example.test",
      phoneNumber: "+251911000000",
      password: "weak",
      confirmPassword: "weak",
      university: "Example University",
      department: "Computer Science",
      category: "STUDENT",
      acceptTerms: false,
    });

    expect(result.success).toBe(false);
  });
});

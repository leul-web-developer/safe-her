import assert from "node:assert/strict";
import express from "express";
import request from "supertest";
import { test } from "node:test";
import { authorize } from "../src/middleware/authorize.js";
import { app } from "../src/app.js";
import { errorHandler } from "../src/middleware/error-handler.js";
import { registerSchema } from "../src/modules/auth/auth.schema.js";

const validRegistration = {
  fullName: "Example Member",
  email: "  MEMBER@example.test ",
  phoneNumber: "+251 911 000 000",
  password: "A_secure_password1!",
  confirmPassword: "A_secure_password1!",
  university: "Example University",
  department: "Computer Science",
  category: "STUDENT",
  acceptTerms: true,
};

test("registration validates strong passwords and normalizes email", () => {
  const parsed = registerSchema.safeParse(validRegistration);

  assert.equal(parsed.success, true);
  if (parsed.success) {
    assert.equal(parsed.data.email, "member@example.test");
  }
});

test("public registration rejects weak passwords and administrator role injection", () => {
  const weakPassword = registerSchema.safeParse({
    ...validRegistration,
    password: "weak",
    confirmPassword: "weak",
  });
  const privilegedRole = registerSchema.safeParse({
    ...validRegistration,
    role: "SUPER_ADMIN",
  });

  assert.equal(weakPassword.success, false);
  assert.equal(privilegedRole.success, false);
});

test("registration requires matching password confirmation and terms acceptance", () => {
  const mismatch = registerSchema.safeParse({
    ...validRegistration,
    confirmPassword: "Different_password1!",
  });
  const termsNotAccepted = registerSchema.safeParse({
    ...validRegistration,
    acceptTerms: false,
  });

  assert.equal(mismatch.success, false);
  assert.equal(termsNotAccepted.success, false);
});

test("invalid registration requests are rejected before database access", async () => {
  const response = await request(app)
    .post("/api/v1/auth/register")
    .set("Origin", "http://localhost:5173")
    .send({});

  assert.equal(response.status, 400);
  assert.equal(response.body.error.code, "VALIDATION_ERROR");
});

test("the current-user endpoint requires an authenticated session", async () => {
  const response = await request(app).get("/api/v1/users/me");

  assert.equal(response.status, 401);
  assert.equal(response.body.error.code, "AUTHENTICATION_REQUIRED");
});

test("authentication mutations reject untrusted origins", async () => {
  const response = await request(app).post("/api/v1/auth/logout");

  assert.equal(response.status, 403);
  assert.equal(response.body.error.code, "UNTRUSTED_ORIGIN");
});

test("authorization requires an active account and the requested permission", async () => {
  const accessApp = express();
  accessApp.get(
    "/assigned-cases",
    (request, response, next) => {
      const scenario = request.get("x-test-scenario");
      response.locals.auth = {
        userId: "test-user",
        status: scenario === "pending" ? "PENDING_APPROVAL" : "ACTIVE",
        roleCodes: scenario === "member" ? ["MEMBER"] : ["CASEWORKER"],
        permissionCodes: scenario === "member" ? [] : ["protection:assigned:read"],
      };
      next();
    },
    authorize("protection:assigned:read"),
    (_request, response) => response.sendStatus(200),
  );
  accessApp.use(errorHandler);

  const allowed = await request(accessApp).get("/assigned-cases");
  const unprivileged = await request(accessApp).get("/assigned-cases").set("x-test-scenario", "member");
  const awaitingApproval = await request(accessApp).get("/assigned-cases").set("x-test-scenario", "pending");

  assert.equal(allowed.status, 200);
  assert.equal(unprivileged.status, 403);
  assert.equal(awaitingApproval.status, 403);
});

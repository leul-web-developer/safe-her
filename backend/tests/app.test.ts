import assert from "node:assert/strict";
import { test } from "node:test";
import request from "supertest";
import { app } from "../src/app.js";

test("health endpoint reports API readiness without database claims", async () => {
  const response = await request(app).get("/api/v1/health");

  assert.equal(response.status, 200);
  assert.deepEqual(response.body, {
    data: {
      status: "ok",
      service: "safeher-api",
    },
  });
});

test("unknown API paths return a consistent not-found response", async () => {
  const response = await request(app).get("/api/v1/not-implemented");

  assert.equal(response.status, 404);
  assert.deepEqual(response.body, {
    error: {
      code: "NOT_FOUND",
      message: "The requested resource was not found.",
    },
  });
});

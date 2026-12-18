import { afterEach, describe, expect, it, vi } from "vitest";
import { getApiHealth } from "./health";

describe("getApiHealth", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns a valid API health response", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ data: { status: "ok", service: "safeher-api" } }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    ));

    await expect(getApiHealth()).resolves.toEqual({
      data: { status: "ok", service: "safeher-api" },
    });
  });

  it("rejects an unexpected response shape", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ data: { status: "ok", service: "another-service" } }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    ));

    await expect(getApiHealth()).rejects.toThrow("unexpected health response");
  });
});

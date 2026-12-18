import { describe, expect, it } from "vitest";
import { resolveLocalizedText } from "./localizedContent";

describe("resolveLocalizedText", () => {
  it("uses the requested language when available", () => {
    expect(resolveLocalizedText({ en: "Hello", am: "ሰላም" }, "am")).toBe("ሰላም");
  });

  it("falls back to English and never returns blank translated content", () => {
    expect(resolveLocalizedText({ en: "Reviewed content", am: " " }, "am")).toBe("Reviewed content");
  });

  it("preserves plain server content without attempting translation", () => {
    expect(resolveLocalizedText("User-authored message", "so")).toBe("User-authored message");
  });

  it("returns an explicit placeholder when no localized value exists", () => {
    expect(resolveLocalizedText({ am: " " }, "so")).toBe("Content unavailable.");
  });
});

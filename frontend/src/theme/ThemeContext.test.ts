import { describe, expect, it } from "vitest";
import { getSystemTheme, resolveThemePreference } from "./ThemeContext";

describe("theme preference", () => {
  it("accepts supported choices and defaults invalid values to system", () => {
    expect(resolveThemePreference("dark")).toBe("dark");
    expect(resolveThemePreference("light")).toBe("light");
    expect(resolveThemePreference("system")).toBe("system");
    expect(resolveThemePreference("sepia")).toBe("system");
    expect(resolveThemePreference(null)).toBe("system");
  });

  it("uses light mode when no system color preference API exists", () => {
    expect(getSystemTheme()).toBe("light");
  });
});

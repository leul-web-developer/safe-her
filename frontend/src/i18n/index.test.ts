import { describe, expect, it } from "vitest";
import i18n, { languageOptions, resolveLanguage, supportedLanguages } from "./index";

describe("SAFEHER language resources", () => {
  it("offers English and all five requested Ethiopian languages", () => {
    expect(supportedLanguages).toEqual(["en", "am", "om", "ti", "so", "aa"]);
    expect(languageOptions.map(({ nativeName }) => nativeName)).toContain("አማርኛ");
    expect(languageOptions.map(({ nativeName }) => nativeName)).toContain("Afaan Oromoo");
    expect(languageOptions.map(({ nativeName }) => nativeName)).toContain("ትግርኛ");
    expect(languageOptions.map(({ nativeName }) => nativeName)).toContain("Soomaali");
    expect(languageOptions.map(({ nativeName }) => nativeName)).toContain("Qafar af");
  });

  it("normalizes locale tags and safely falls back for unsupported locales", () => {
    expect(resolveLanguage("am-ET")).toBe("am");
    expect(resolveLanguage("fr-FR")).toBe("en");
  });

  it("translates core homepage content and falls back for unreviewed safety copy", () => {
    const amharic = i18n.getFixedT("am");
    expect(amharic("home.titleFirst")).toBe("የኢትዮጵያ ሴቶችን");
    expect(amharic("home.protectionBody")).toBe(i18n.getFixedT("en")("home.protectionBody"));
  });
});

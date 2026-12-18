import { resolveLanguage } from "../i18n";
import type { SupportedLanguage } from "../i18n";

export type LocalizedText = Partial<Record<SupportedLanguage, string>>;
export type PublicLocalizedContent = string | LocalizedText;

const unavailableContent = "Content unavailable.";

export function resolveLocalizedText(
  content: PublicLocalizedContent,
  language: string,
  fallbackLanguage: SupportedLanguage = "en",
): string {
  if (typeof content === "string") return content;

  const requestedLanguage = resolveLanguage(language);
  const candidates = [
    content[requestedLanguage],
    content[fallbackLanguage],
    content.en,
    ...Object.values(content),
  ];
  return candidates.find((candidate) => typeof candidate === "string" && candidate.trim().length > 0)?.trim()
    ?? unavailableContent;
}

import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import afar from "./locales/aa.json";
import amharic from "./locales/am.json";
import english from "./locales/en.json";
import oromo from "./locales/om.json";
import somali from "./locales/so.json";
import tigrinya from "./locales/ti.json";

export const LANGUAGE_STORAGE_KEY = "safeher-language";
export const supportedLanguages = ["en", "am", "om", "ti", "so", "aa"] as const;
export type SupportedLanguage = (typeof supportedLanguages)[number];

export const languageOptions: { code: SupportedLanguage; nativeName: string; englishName: string }[] = [
  { code: "en", nativeName: "English", englishName: "English" },
  { code: "am", nativeName: "አማርኛ", englishName: "Amharic" },
  { code: "om", nativeName: "Afaan Oromoo", englishName: "Oromo" },
  { code: "ti", nativeName: "ትግርኛ", englishName: "Tigrinya" },
  { code: "so", nativeName: "Soomaali", englishName: "Somali" },
  { code: "aa", nativeName: "Qafar af", englishName: "Afar" },
];

export function resolveLanguage(value: string | null | undefined): SupportedLanguage {
  const language = value?.toLowerCase().split("-")[0];
  return supportedLanguages.find((supported) => supported === language) ?? "en";
}

function readSavedLanguage(): SupportedLanguage {
  try {
    return resolveLanguage(window.localStorage.getItem(LANGUAGE_STORAGE_KEY));
  } catch {
    return "en";
  }
}

function syncDocumentLanguage(language: string): void {
  if (typeof document === "undefined") return;
  document.documentElement.lang = resolveLanguage(language);
  document.documentElement.dir = "ltr";
}

const resources = {
  en: { translation: english },
  am: { translation: amharic },
  om: { translation: oromo },
  ti: { translation: tigrinya },
  so: { translation: somali },
  aa: { translation: afar },
};

void i18n.use(initReactI18next).init({
  resources,
  lng: readSavedLanguage(),
  fallbackLng: "en",
  supportedLngs: supportedLanguages,
  load: "languageOnly",
  interpolation: { escapeValue: false },
  returnNull: false,
  react: { useSuspense: false },
});

i18n.on("languageChanged", (language) => {
  const resolvedLanguage = resolveLanguage(language);
  syncDocumentLanguage(resolvedLanguage);
  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, resolvedLanguage);
  } catch {
    // Language selection remains active for the current page if storage is unavailable.
  }
});

syncDocumentLanguage(i18n.language);

export default i18n;

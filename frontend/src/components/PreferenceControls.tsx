import { useTranslation } from "react-i18next";
import { languageOptions, resolveLanguage } from "../i18n";
import { resolveThemePreference, useTheme } from "../theme/ThemeContext";
import type { ThemePreference } from "../theme/ThemeContext";

function GlobeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M3.5 12h17M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
    </svg>
  );
}

function ThemeIcon({ theme }: { theme: ThemePreference }) {
  if (theme === "light") {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
      </svg>
    );
  }
  if (theme === "dark") {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M20.2 15.1A8.8 8.8 0 0 1 8.9 3.8 8.9 8.9 0 1 0 20.2 15.1Z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="4" width="18" height="13" rx="2" />
      <path d="M8 21h8m-4-4v4" />
    </svg>
  );
}

export function PreferenceControls({ compact = false }: { compact?: boolean }) {
  const { t, i18n } = useTranslation();
  const { theme, setTheme } = useTheme();
  const language = resolveLanguage(i18n.resolvedLanguage ?? i18n.language);
  const className = compact ? "preference-controls is-compact" : "preference-controls";

  return (
    <div className={className}>
      <label className="preference-control language-control">
        <GlobeIcon />
        <span className="sr-only">{t("settings.chooseLanguage")}</span>
        <select
          aria-label={t("settings.chooseLanguage")}
          value={language}
          onChange={(event) => void i18n.changeLanguage(resolveLanguage(event.target.value))}
        >
          {languageOptions.map((option) => (
            <option value={option.code} key={option.code}>{option.nativeName}</option>
          ))}
        </select>
      </label>
      <label className="preference-control theme-control">
        <ThemeIcon theme={theme} />
        <span className="sr-only">{t("settings.chooseTheme")}</span>
        <select
          aria-label={t("settings.chooseTheme")}
          value={theme}
          onChange={(event) => setTheme(resolveThemePreference(event.target.value))}
        >
          <option value="system">{t("settings.system")}</option>
          <option value="light">{t("settings.light")}</option>
          <option value="dark">{t("settings.dark")}</option>
        </select>
      </label>
    </div>
  );
}

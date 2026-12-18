import { useTranslation } from "react-i18next";
import { BrandLogo } from "./BrandLogo";
import { PreferenceControls } from "./PreferenceControls";
import { resolveLanguage } from "../i18n";

export function LoadingState({ label }: { label?: string }) {
  const { t } = useTranslation();
  return (
    <main className="feedback-page">
      <PreferenceControls compact />
      <BrandLogo variant="symbol" alt="" />
      <p role="status">{label ?? t("common.loading")}</p>
    </main>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  const { t, i18n } = useTranslation();
  return (
    <section className="feedback-card" role="alert">
      <PreferenceControls compact />
      <h2>{t("common.requestFailed")}</h2>
      <p>{message}</p>
      {onRetry && (
        <button className="button button-primary" type="button" onClick={onRetry}>
          {t("common.tryAgain")}
        </button>
      )}
      {resolveLanguage(i18n.resolvedLanguage ?? i18n.language) !== "en" && (
        <p className="auth-translation-note" role="note">{t("settings.translationReview")}</p>
      )}
    </section>
  );
}

export function EmptyState({ children }: { children: string }) {
  return <p className="empty-state">{children}</p>;
}

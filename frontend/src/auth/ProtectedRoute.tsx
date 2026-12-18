import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { ErrorState, LoadingState } from "../components/feedback";

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const { user, loading, sessionChecked, error, refresh } = useAuth();
  const location = useLocation();
  const requestedSession = useRef(false);

  useEffect(() => {
    if (!sessionChecked && !loading && !requestedSession.current) {
      requestedSession.current = true;
      void refresh();
    }
  }, [sessionChecked, loading, refresh]);

  if (!sessionChecked || loading) return <LoadingState label={t("dashboard.loadingSession")} />;
  if (error) return <ErrorState message={error} onRetry={() => void refresh()} />;
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return children;
}

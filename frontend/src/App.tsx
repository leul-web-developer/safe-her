import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./auth/AuthContext";
import { ProtectedRoute } from "./auth/ProtectedRoute";
import {
  ForgotPasswordPage,
  LoginPage,
  RegistrationPage,
  ResetPasswordPage,
  VerifyEmailPage,
} from "./auth/AuthPages";
import { BrandLogo } from "./components/BrandLogo";
import { PreferenceControls } from "./components/PreferenceControls";
import { DashboardPage, ProfilePage } from "./dashboard/Dashboard";
import { HomePage } from "./home/HomePage";
import { useTranslation } from "react-i18next";
import "./auth/auth.css";

function NotFoundPage() {
  const { t } = useTranslation();
  return (
    <main className="not-found-page">
      <PreferenceControls />
      <BrandLogo variant="symbol" alt="" />
      <h1>{t("common.notFoundTitle")}</h1>
      <p>{t("common.notFoundBody")}</p>
      <Link className="button button-primary" to="/">{t("common.backToHome")}</Link>
    </main>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegistrationPage />} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;

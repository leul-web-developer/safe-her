import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  authApi,
  loginFormSchema,
  registrationCategories,
  registrationFormSchema,
  strongPasswordSchema,
} from "../api/auth";
import type { RegistrationInput } from "../api/auth";
import { PreferenceControls } from "../components/PreferenceControls";
import { useAuth } from "./AuthContext";
import { BrandLogo } from "../components/BrandLogo";
import { resolveLanguage } from "../i18n";

const validationKeyByMessage: Record<string, string> = {
  "Enter a valid email address.": "validation.email",
  "Enter your password.": "validation.passwordRequired",
  "Enter your full name.": "validation.fullName",
  "Enter a valid phone number.": "validation.phone",
  "Enter your university.": "validation.university",
  "Enter your department.": "validation.department",
  "Use at least 12 characters.": "validation.passwordMin",
  "Use no more than 128 characters.": "validation.passwordMax",
  "Include a lowercase letter.": "validation.lowercase",
  "Include an uppercase letter.": "validation.uppercase",
  "Include a number.": "validation.number",
  "Include a symbol.": "validation.symbol",
  "Passwords do not match.": "validation.passwordMismatch",
  "Accept the terms and privacy policy to continue.": "validation.acceptTerms",
};

function fieldErrors(
  error: { issues: Array<{ path: PropertyKey[]; message: string }> },
  translate: (key: string) => string,
) {
  return Object.fromEntries(error.issues.map((issue) => [
    String(issue.path[0] ?? "form"),
    validationKeyByMessage[issue.message] ? translate(validationKeyByMessage[issue.message]) : issue.message,
  ]));
}

function AuthLayout({
  children,
  title,
  description,
}: {
  children: ReactNode;
  title: string;
  description: string;
}) {
  const { t, i18n } = useTranslation();
  const selectedLanguage = resolveLanguage(i18n.resolvedLanguage ?? i18n.language);

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <div className="auth-header-tools">
          <Link className="auth-brand" to="/" aria-label={t("common.homeLabel")}>
            <BrandLogo variant="login" alt={t("common.slogan")} />
          </Link>
          <PreferenceControls compact />
        </div>
        {selectedLanguage !== "en" && <p className="auth-translation-note" role="note">{t("settings.translationReview")}</p>}
        <div className="auth-intro">
          <p className="eyebrow">{t("auth.eyebrow")}</p>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
        {children}
      </section>
      <aside className="auth-aside" aria-label={t("auth.missionEyebrow")}>
        <div className="auth-aside-mark" aria-hidden="true">
          <BrandLogo variant="symbol" alt="" />
        </div>
        <p className="eyebrow">{t("auth.missionEyebrow")}</p>
        <h2>{t("auth.asideTitle")}</h2>
        <p>{t("auth.asideDescription")}</p>
        <span className="auth-slogan">{t("common.slogan")}</span>
      </aside>
    </main>
  );
}

function FieldError({ children }: { children?: string }) {
  return children ? <span className="field-error" role="alert">{children}</span> : null;
}

function PasswordInput({
  id,
  label,
  value,
  onChange,
  visible,
  onToggle,
  error,
  autoComplete,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  visible: boolean;
  onToggle: () => void;
  error?: string;
  autoComplete: string;
}) {
  const { t } = useTranslation();
  return (
    <div className="form-field">
      <label htmlFor={id}>{label}</label>
      <div className="password-wrap">
        <input
          id={id}
          name={id}
          type={visible ? "text" : "password"}
          value={value}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(event) => onChange(event.target.value)}
        />
        <button className="password-toggle" type="button" onClick={onToggle} aria-label={`${t(visible ? "common.hide" : "common.show")} ${label.toLowerCase()}`}>
          {t(visible ? "common.hide" : "common.show")}
        </button>
      </div>
      {error && <span id={`${id}-error`} className="field-error" role="alert">{error}</span>}
    </div>
  );
}

export function LoginPage() {
  const { t } = useTranslation();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "", rememberMe: false });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = loginFormSchema.safeParse(form);
    if (!result.success) {
      setErrors(fieldErrors(result.error, t));
      return;
    }
    setErrors({});
    setFormError("");
    setBusy(true);
    try {
      await login(result.data);
      navigate("/dashboard", { replace: true });
    } catch (error) {
      setFormError(error instanceof Error ? error.message : t("auth.signInFailed"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout title={t("auth.welcome")} description={t("auth.loginDescription")}>
      <form className="auth-form" onSubmit={(event) => void submit(event)} noValidate>
        {formError && <p className="form-alert" role="alert">{formError}</p>}
        <div className="form-field">
          <label htmlFor="login-email">{t("auth.email")}</label>
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            value={form.email}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "login-email-error" : undefined}
            onChange={(event) => setForm((value) => ({ ...value, email: event.target.value }))}
          />
          <FieldError>{errors.email}</FieldError>
        </div>
        <PasswordInput
          id="login-password"
          label={t("auth.password")}
          value={form.password}
          autoComplete="current-password"
          visible={visible}
          onToggle={() => setVisible((value) => !value)}
          error={errors.password}
          onChange={(password) => setForm((value) => ({ ...value, password }))}
        />
        <div className="form-options">
          <label className="check-label">
            <input
              type="checkbox"
              checked={form.rememberMe}
              onChange={(event) => setForm((value) => ({ ...value, rememberMe: event.target.checked }))}
            />
            <span>{t("auth.remember")}</span>
          </label>
          <Link to="/forgot-password">{t("auth.forgot")}</Link>
        </div>
        <button className="button button-primary auth-submit" type="submit" disabled={busy}>
          {busy ? t("auth.signingIn") : t("auth.signIn")}
        </button>
        <p className="auth-switch">{t("auth.newTo")} <Link to="/register">{t("auth.createAccount")}</Link></p>
      </form>
    </AuthLayout>
  );
}

export function RegistrationPage() {
  const { t } = useTranslation();
  const [form, setForm] = useState<Omit<RegistrationInput, "acceptTerms"> & { acceptTerms: boolean }>({
    fullName: "",
    email: "",
    phoneNumber: "",
    password: "",
    confirmPassword: "",
    university: "",
    department: "",
    category: "STUDENT",
    acceptTerms: false,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = registrationFormSchema.safeParse(form);
    if (!result.success) {
      setErrors(fieldErrors(result.error, t));
      return;
    }
    setErrors({});
    setFormError("");
    setBusy(true);
    try {
      setSuccess(await authApi.register(result.data));
    } catch (error) {
      setFormError(error instanceof Error ? error.message : t("auth.registrationFailed"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout title={t("auth.createTitle")} description={t("auth.registerDescription")}>
      {success ? (
        <div className="form-success" role="status">
          <h2>{t("auth.oneMoreStep")}</h2>
          <p>{success}</p>
          <Link className="button button-primary" to="/verify-email">{t("auth.resendVerification")}</Link>
          <p className="auth-switch"><Link to="/login">{t("auth.returnSignIn")}</Link></p>
        </div>
      ) : (
        <form className="auth-form registration-form" onSubmit={(event) => void submit(event)} noValidate>
          {formError && <p className="form-alert" role="alert">{formError}</p>}
          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="register-name">{t("auth.fullName")}</label>
              <input id="register-name" autoComplete="name" value={form.fullName} onChange={(event) => setForm((value) => ({ ...value, fullName: event.target.value }))} aria-invalid={Boolean(errors.fullName)} />
              <FieldError>{errors.fullName}</FieldError>
            </div>
            <div className="form-field">
              <label htmlFor="register-email">{t("auth.email")}</label>
              <input id="register-email" type="email" autoComplete="email" value={form.email} onChange={(event) => setForm((value) => ({ ...value, email: event.target.value }))} aria-invalid={Boolean(errors.email)} />
              <FieldError>{errors.email}</FieldError>
            </div>
            <div className="form-field">
              <label htmlFor="register-phone">{t("auth.phone")}</label>
              <input id="register-phone" type="tel" autoComplete="tel" value={form.phoneNumber} onChange={(event) => setForm((value) => ({ ...value, phoneNumber: event.target.value }))} aria-invalid={Boolean(errors.phoneNumber)} />
              <FieldError>{errors.phoneNumber}</FieldError>
            </div>
            <div className="form-field">
              <label htmlFor="register-category">{t("auth.category")}</label>
              <select id="register-category" value={form.category} onChange={(event) => setForm((value) => ({
                ...value,
                category: registrationCategories.find((category) => category === event.target.value) ?? value.category,
              }))}>
                {registrationCategories.map((category) => <option value={category} key={category}>{t(`auth.categories.${category}`)}</option>)}
              </select>
              <FieldError>{errors.category}</FieldError>
            </div>
            <div className="form-field">
              <label htmlFor="register-university">{t("auth.university")}</label>
              <input id="register-university" autoComplete="organization" value={form.university} onChange={(event) => setForm((value) => ({ ...value, university: event.target.value }))} aria-invalid={Boolean(errors.university)} />
              <FieldError>{errors.university}</FieldError>
            </div>
            <div className="form-field">
              <label htmlFor="register-department">{t("auth.department")}</label>
              <input id="register-department" value={form.department} onChange={(event) => setForm((value) => ({ ...value, department: event.target.value }))} aria-invalid={Boolean(errors.department)} />
              <FieldError>{errors.department}</FieldError>
            </div>
            <PasswordInput
              id="register-password"
              label={t("auth.password")}
              value={form.password}
              autoComplete="new-password"
              visible={visible}
              onToggle={() => setVisible((value) => !value)}
              error={errors.password}
              onChange={(password) => setForm((value) => ({ ...value, password }))}
            />
            <PasswordInput
              id="register-confirm"
              label={t("auth.confirmPassword")}
              value={form.confirmPassword}
              autoComplete="new-password"
              visible={visible}
              onToggle={() => setVisible((value) => !value)}
              error={errors.confirmPassword}
              onChange={(confirmPassword) => setForm((value) => ({ ...value, confirmPassword }))}
            />
          </div>
          <p className="password-hint">{t("auth.passwordHint")}</p>
          <div className="form-field">
            <label className="check-label">
              <input
                type="checkbox"
                checked={form.acceptTerms}
                onChange={(event) => setForm((value) => ({ ...value, acceptTerms: event.target.checked }))}
                aria-invalid={Boolean(errors.acceptTerms)}
              />
              <span>{t("auth.acceptTerms")}</span>
            </label>
            <FieldError>{errors.acceptTerms}</FieldError>
          </div>
          <button className="button button-primary auth-submit" type="submit" disabled={busy}>
            {busy ? t("auth.creating") : t("auth.create")}
          </button>
          <p className="auth-switch">{t("auth.alreadyRegistered")} <Link to="/login">{t("auth.signIn")}</Link></p>
        </form>
      )}
    </AuthLayout>
  );
}

export function VerifyEmailPage() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token");
  const completed = searchParams.get("verified") === "1";
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!token) return;
    let active = true;
    void authApi.verifyEmail(token)
      .then((result) => {
        if (active) {
          setMessage(result);
          navigate("/verify-email?verified=1", { replace: true });
        }
      })
      .catch((requestError: unknown) => { if (active) setError(requestError instanceof Error ? requestError.message : t("auth.verificationFailed")); });
    return () => { active = false; };
  }, [token, navigate]);

  async function resend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      setMessage(await authApi.resendVerification(email));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : t("auth.resendFailed"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout title={token ? t("auth.verifyEmail") : t("auth.checkEmail")} description={t("auth.verifyDescription")}>
      {error && <p className="form-alert" role="alert">{error}</p>}
      {message && <p className="form-success" role="status">{message}</p>}
      {!token && !completed && (
        <form className="auth-form" onSubmit={(event) => void resend(event)}>
          <div className="form-field">
            <label htmlFor="verification-email">{t("auth.email")}</label>
            <input id="verification-email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
          </div>
          <button className="button button-primary auth-submit" type="submit" disabled={busy}>{busy ? t("auth.requesting") : t("auth.resend")}</button>
        </form>
      )}
      <p className="auth-switch"><Link to="/login">{t("auth.returnSignIn")}</Link></p>
    </AuthLayout>
  );
}

export function ForgotPasswordPage() {
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      setMessage(await authApi.forgotPassword(email));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : t("auth.resetRequestFailed"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout title={t("auth.resetTitle")} description={t("auth.resetDescription")}>
      {error && <p className="form-alert" role="alert">{error}</p>}
      {message && <p className="form-success" role="status">{message}</p>}
      <form className="auth-form" onSubmit={(event) => void submit(event)}>
        <div className="form-field">
          <label htmlFor="forgot-email">{t("auth.email")}</label>
          <input id="forgot-email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
        </div>
        <button className="button button-primary auth-submit" type="submit" disabled={busy}>{busy ? t("auth.sending") : t("auth.sendReset")}</button>
        <p className="auth-switch"><Link to="/login">{t("auth.returnSignIn")}</Link></p>
      </form>
    </AuthLayout>
  );
}

export function ResetPasswordPage() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token") ?? "";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [visible, setVisible] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!token) {
      setError(t("auth.resetLinkIncomplete"));
      return;
    }
    const passwordResult = strongPasswordSchema.safeParse(password);
    if (!passwordResult.success) {
      const message = passwordResult.error.issues[0]?.message ?? "";
      setError(validationKeyByMessage[message] ? t(validationKeyByMessage[message]) : t("auth.strongerPassword"));
      return;
    }
    if (password !== confirmPassword) {
      setError(t("validation.passwordMismatch"));
      return;
    }
    setBusy(true);
    try {
      setMessage(await authApi.resetPassword(token, password, confirmPassword));
      navigate("/reset-password?done=1", { replace: true });
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : t("auth.resetFailed"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout title={t("auth.newPasswordTitle")} description={t("auth.newPasswordDescription")}>
      {error && <p className="form-alert" role="alert">{error}</p>}
      {message && <p className="form-success" role="status">{message}</p>}
      {!message && (
        <form className="auth-form" onSubmit={(event) => void submit(event)}>
          <PasswordInput id="reset-password" label={t("auth.newPassword")} value={password} autoComplete="new-password" visible={visible} onToggle={() => setVisible((value) => !value)} onChange={setPassword} />
          <PasswordInput id="reset-confirm" label={t("auth.confirmNewPassword")} value={confirmPassword} autoComplete="new-password" visible={visible} onToggle={() => setVisible((value) => !value)} onChange={setConfirmPassword} />
          <button className="button button-primary auth-submit" type="submit" disabled={busy}>{busy ? t("auth.saving") : t("auth.reset")}</button>
        </form>
      )}
      <p className="auth-switch"><Link to="/login">{t("auth.returnSignIn")}</Link></p>
    </AuthLayout>
  );
}

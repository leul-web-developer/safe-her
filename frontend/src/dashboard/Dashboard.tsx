import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router-dom";
import type { AuthenticatedUser } from "../api/auth";
import { useAuth } from "../auth/AuthContext";
import { BrandLogo } from "../components/BrandLogo";
import { EmptyState } from "../components/feedback";
import { PreferenceControls } from "../components/PreferenceControls";
import { resolveLanguage } from "../i18n";

type DashboardSection = {
  id: string;
  title: string;
  description: string;
};

type DashboardDefinition = {
  title: string;
  summary: string;
  sections: DashboardSection[];
};

const dashboardByRole: Record<string, DashboardDefinition> = {
  SUPER_ADMIN: {
    title: "Super administrator",
    summary: "Platform operations and system governance.",
    sections: [
      { id: "users", title: "User management", description: "Manage platform accounts through authorized administration tools." },
      { id: "access", title: "Roles & permissions", description: "Review role assignments and permission governance." },
      { id: "institutions", title: "Institution management", description: "Maintain approved university and partner records." },
      { id: "monitoring", title: "System monitoring", description: "Review service health and operational signals." },
      { id: "audit", title: "Audit logs", description: "Review authorized platform audit events." },
    ],
  },
  GOVERNMENT_OFFICER: {
    title: "Government dashboard",
    summary: "Approved national program indicators and aggregate participation.",
    sections: [
      { id: "programs", title: "Program indicators", description: "View approved national women's empowerment program indicators." },
      { id: "universities", title: "University participation", description: "Review participating institutions and aggregate engagement." },
      { id: "scholarships", title: "Scholarship indicators", description: "Review approved aggregate scholarship statistics." },
      { id: "employment", title: "Employment indicators", description: "Review consent-based aggregate employment outcomes." },
    ],
  },
  UNIVERSITY_ADMIN: {
    title: "University administrator",
    summary: "Institution-level participation and academic indicators.",
    sections: [
      { id: "overview", title: "University overview", description: "Review institution-level aggregate indicators." },
      { id: "students", title: "Student management", description: "Manage authorized student directory information." },
      { id: "academics", title: "Academic indicators", description: "Review academic participation and progress summaries." },
      { id: "opportunities", title: "Institutional opportunities", description: "Coordinate approved university opportunities." },
    ],
  },
  CASEWORKER: {
    title: "Caseworker dashboard",
    summary: "Assigned protection cases and secure follow-up.",
    sections: [
      { id: "assigned-cases", title: "Assigned cases", description: "Access is limited to cases explicitly assigned to your caseworker account." },
      { id: "follow-up", title: "Secure follow-up", description: "Record authorized case follow-up and status updates." },
      { id: "referrals", title: "Referrals", description: "Coordinate approved referrals with authorized support providers." },
    ],
  },
  GENDER_AFFAIRS_OFFICER: {
    title: "Gender affairs dashboard",
    summary: "Coordinate approved university gender-affairs services and aggregate support indicators.",
    sections: [
      { id: "programs", title: "Campus programs", description: "Coordinate approved gender-equality and student-welfare programs." },
      { id: "referrals", title: "Support referrals", description: "Manage authorized service referrals in your institution." },
      { id: "indicators", title: "Institution indicators", description: "Review approved aggregate indicators for your university." },
    ],
  },
  NGO_PARTNER: {
    title: "NGO partner dashboard",
    summary: "Coordinate approved partnership activities and programs.",
    sections: [
      { id: "partnerships", title: "Partnership activities", description: "Coordinate approved SAFEHER partnership work." },
      { id: "programs", title: "Programs", description: "Review programs that your organization is authorized to support." },
      { id: "reporting", title: "Program reporting", description: "Review approved, non-confidential program indicators." },
    ],
  },
  WOMEN_ENTREPRENEUR: {
    title: "Entrepreneur dashboard",
    summary: "A workspace for women-led ideas, ventures and connections.",
    sections: [
      { id: "startup", title: "Startup profile", description: "Manage a women-led venture profile." },
      { id: "ideas", title: "Business ideas", description: "Prepare and submit an innovation or business idea." },
      { id: "mentorship", title: "Mentorship connections", description: "Explore startup mentorship opportunities." },
      { id: "grants", title: "Grants & competitions", description: "Find relevant grant and innovation competition opportunities." },
    ],
  },
  LECTURER: {
    title: "Lecturer dashboard",
    summary: "Course resources, student learning and academic mentorship.",
    sections: [
      { id: "courses", title: "Course management", description: "Coordinate teaching and learning activities." },
      { id: "materials", title: "Learning materials", description: "Share approved course materials with learners." },
      { id: "progress", title: "Student progress", description: "Review academic progress within authorized courses." },
      { id: "mentorship", title: "Academic mentorship", description: "Coordinate academic mentorship and tutorials." },
    ],
  },
  GRADUATE: {
    title: "Graduate dashboard",
    summary: "Build your career profile and connect with opportunities.",
    sections: [
      { id: "career-profile", title: "Career profile", description: "Manage your professional profile and preferences." },
      { id: "jobs", title: "Jobs & internships", description: "Explore verified employment and internship opportunities." },
      { id: "portfolio", title: "CV & portfolio", description: "Prepare a CV and showcase your work." },
      { id: "mentorship", title: "Mentorship", description: "Explore opportunities to mentor emerging talent." },
    ],
  },
  SENIOR_STUDENT_MENTOR: {
    title: "Mentor dashboard",
    summary: "Support students through learning, encouragement and guidance.",
    sections: [
      { id: "mentees", title: "Assigned students", description: "View students assigned to your mentorship." },
      { id: "tutorials", title: "Tutorial management", description: "Organize tutorials and learning sessions." },
      { id: "resources", title: "Learning resources", description: "Prepare resources for your learning community." },
      { id: "progress", title: "Student progress", description: "Follow progress for students you are authorized to support." },
    ],
  },
  STUDENT: {
    title: "Student dashboard",
    summary: "Your learning, community and opportunities in one place.",
    sections: [
      { id: "academic-progress", title: "Academic progress", description: "Follow your academic goals and progress." },
      { id: "courses", title: "Enrolled courses", description: "Continue learning with your enrolled courses." },
      { id: "materials", title: "Learning materials", description: "Access course notes and learning resources." },
      { id: "scholarships", title: "Scholarships & opportunities", description: "Explore study, fellowship and career opportunities." },
      { id: "groups", title: "Community groups", description: "Connect with peers and academic communities." },
      { id: "events", title: "Upcoming events", description: "Find learning and leadership events." },
    ],
  },
};

const dashboardPermissionByRole: Record<string, string> = {
  SUPER_ADMIN: "dashboard:super_admin:read",
  GOVERNMENT_OFFICER: "dashboard:government:read",
  UNIVERSITY_ADMIN: "dashboard:university_admin:read",
  CASEWORKER: "dashboard:caseworker:read",
  GENDER_AFFAIRS_OFFICER: "dashboard:gender_affairs:read",
  NGO_PARTNER: "dashboard:ngo_partner:read",
  WOMEN_ENTREPRENEUR: "dashboard:entrepreneur:read",
  LECTURER: "dashboard:lecturer:read",
  GRADUATE: "dashboard:graduate:read",
  SENIOR_STUDENT_MENTOR: "dashboard:mentor:read",
  STUDENT: "dashboard:student:read",
};

export function getDashboardDefinition(user: AuthenticatedUser): DashboardDefinition {
  if (user.status === "PENDING_APPROVAL") {
    return {
      title: "Institutional account review",
      summary: "Your email is verified. An authorized institution administrator must approve this account before role-specific access is enabled.",
      sections: [],
    };
  }

  for (const [role, definition] of Object.entries(dashboardByRole)) {
    const requiredPermission = dashboardPermissionByRole[role];
    if (user.roles.includes(role) && requiredPermission && user.permissions.includes(requiredPermission)) {
      return definition;
    }
  }

  return {
    title: "Member dashboard",
    summary: "Your account is active. Role-specific dashboard access will appear when it is approved for your account.",
    sections: [],
  };
}

function DashboardCard({ section }: { section: DashboardSection }) {
  const { t } = useTranslation();
  return (
    <article className="dashboard-card" id={section.id}>
      <div className="dashboard-card-icon" aria-hidden="true">{section.title.slice(0, 1)}</div>
      <h2>{section.title}</h2>
      <p>{section.description}</p>
      <EmptyState>{t("dashboard.noLiveData")}</EmptyState>
    </article>
  );
}

function NotificationPanel() {
  const { t } = useTranslation();
  return (
    <details className="header-menu">
      <summary aria-label={t("dashboard.notifications")}>{t("dashboard.notifications")} <span className="notification-dot" aria-hidden="true" /></summary>
      <div className="header-menu-panel">
        <strong>{t("dashboard.notifications")}</strong>
        <EmptyState>{t("dashboard.noNotifications")}</EmptyState>
      </div>
    </details>
  );
}

function UserProfile({ user, onLogout }: { user: AuthenticatedUser; onLogout: () => void }) {
  const { t } = useTranslation();
  return (
    <details className="header-menu profile-menu">
      <summary aria-label={t("dashboard.profile")}><span className="profile-avatar" aria-hidden="true">{user.fullName.slice(0, 1).toUpperCase()}</span><span className="profile-menu-name">{user.fullName}</span></summary>
      <div className="header-menu-panel">
        <strong>{user.fullName}</strong>
        <span className="profile-email">{user.email}</span>
        <span className="profile-role">{user.roles.join(", ") || "Member"}</span>
        <Link className="text-button profile-link" to="/profile">{t("dashboard.viewProfile")}</Link>
        <button type="button" className="text-button" onClick={onLogout}>{t("dashboard.signOut")}</button>
      </div>
    </details>
  );
}

function DashboardLayout({ user }: { user: AuthenticatedUser }) {
  const { t, i18n } = useTranslation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const { logout } = useAuth();
  const navigate = useNavigate();
  const dashboard = getDashboardDefinition(user);
  const role = Object.keys(dashboardPermissionByRole).find((candidate) =>
    user.roles.includes(candidate) && user.permissions.includes(dashboardPermissionByRole[candidate]),
  );
  const roleName = role ? t(`dashboard.roleNames.${role}`, { defaultValue: dashboard.title }) : dashboard.title;
  const dashboardTitle = dashboard.title === "Institutional account review"
    ? t("dashboard.pendingTitle")
    : dashboard.title === "Member dashboard"
      ? t("dashboard.memberTitle")
      : roleName;
  const dashboardSummary = dashboard.title === "Institutional account review"
    ? t("dashboard.pendingSummary")
    : dashboard.title === "Member dashboard"
      ? t("dashboard.memberSummary")
      : dashboard.summary;
  const dashboardSections = dashboard.sections.map((section) => ({
    ...section,
    title: t(`dashboard.sectionNames.${section.id}`, { defaultValue: section.title }),
  }));
  const selectedLanguage = resolveLanguage(i18n.resolvedLanguage ?? i18n.language);

  async function handleLogout() {
    setLogoutError("");
    try {
      await logout();
      navigate("/", { replace: true });
    } catch (error) {
      setLogoutError(error instanceof Error ? error.message : "Could not sign out. Please retry.");
    }
  }

  return (
    <div className="dashboard-shell">
      <aside id="dashboard-sidebar" className={`dashboard-sidebar${mobileOpen ? " is-open" : ""}`}>
        <Link to="/" className="dashboard-brand" aria-label="SAFEHER home">
          <BrandLogo variant="sidebar" alt="SAFEHER" />
        </Link>
        <p className="sidebar-label">{t("dashboard.workspace")}</p>
        <nav className="dashboard-nav" aria-label={t("dashboard.navigationLabel")}>
          <a className="dashboard-nav-link is-active" href="#dashboard-overview" onClick={() => setMobileOpen(false)}>{t("dashboard.overview")}</a>
          {dashboardSections.map((section) => (
            <a className="dashboard-nav-link" href={`#${section.id}`} key={section.id} onClick={() => setMobileOpen(false)}>{section.title}</a>
          ))}
          <Link className="dashboard-nav-link" to="/profile" onClick={() => setMobileOpen(false)}>{t("dashboard.profile")}</Link>
        </nav>
        <div className="sidebar-footer">
          <span className="sidebar-slogan">{t("common.slogan")}</span>
          <Link to="/">{t("dashboard.backHome")}</Link>
        </div>
      </aside>

      <div className="dashboard-main">
        <header className="dashboard-header">
          <button className="mobile-nav-toggle" type="button" aria-expanded={mobileOpen} aria-controls="dashboard-sidebar" onClick={() => setMobileOpen((open) => !open)}>
            <span className="sr-only">{t("dashboard.toggleNavigation")}</span><span aria-hidden="true">☰</span>
          </button>
          <div className="dashboard-header-title"><span>SAFEHER /</span> {dashboardTitle}</div>
          <div className="dashboard-header-actions">
            <PreferenceControls compact />
            <NotificationPanel />
            <UserProfile user={user} onLogout={() => void handleLogout()} />
          </div>
        </header>

        <main className="dashboard-content" id="dashboard-overview">
          <div className="dashboard-welcome">
            <div>
              <p className="eyebrow">{t("dashboard.yourSpace")}</p>
              <h1>{t("dashboard.welcomeName", { name: user.fullName.split(" ")[0] })}</h1>
              <p>{dashboardSummary}</p>
            </div>
            <span className={`account-status status-${user.status.toLowerCase()}`}>{user.status.replaceAll("_", " ")}</span>
          </div>

          {logoutError && <p className="form-alert dashboard-alert" role="alert">{logoutError}</p>}

          {selectedLanguage !== "en" && <p className="auth-translation-note" role="note">{t("settings.translationReview")}</p>}

          {dashboardSections.length > 0 ? (
            <div className="dashboard-card-grid">
              {dashboardSections.map((section) => <DashboardCard section={section} key={section.id} />)}
            </div>
          ) : (
            <section className="approval-card">
              <span className="approval-mark" aria-hidden="true">✓</span>
              <div>
                <h2>{t("dashboard.accountLimited")}</h2>
                <p>{dashboardSummary}</p>
              </div>
            </section>
          )}

          <footer className="dashboard-footer">
            <span>SAFEHER · {t("common.slogan")}</span>
            <span>{t("dashboard.privateInfo")}</span>
          </footer>
        </main>
      </div>
    </div>
  );
}

export function DashboardPage() {
  const { user } = useAuth();
  if (!user) return null;
  return <DashboardLayout user={user} />;
}

export function ProfilePage() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  if (!user) return null;

  const profileFields = [
    [t("dashboard.fullName"), user.fullName],
    [t("dashboard.email"), user.email],
    [t("dashboard.phone"), user.phoneNumber],
    [t("dashboard.university"), user.university.name],
    [t("dashboard.department"), user.department.name],
    [t("dashboard.category"), user.registrationCategory.replaceAll("_", " ")],
    [t("dashboard.status"), user.status.replaceAll("_", " ")],
    [t("dashboard.roles"), user.roles.join(", ") || "Member"],
  ];
  const selectedLanguage = resolveLanguage(i18n.resolvedLanguage ?? i18n.language);

  return (
    <main className="profile-page">
      <header className="profile-page-header">
        <Link to="/dashboard" aria-label={t("dashboard.backDashboard")}><BrandLogo variant="dashboard" alt="SAFEHER" /></Link>
        <div className="profile-header-tools">
          <PreferenceControls compact />
          <Link className="quiet-link" to="/dashboard">{t("dashboard.backDashboard")}</Link>
        </div>
      </header>
      <section className="profile-page-content">
        <p className="eyebrow">{t("dashboard.profileEyebrow")}</p>
        <h1>{t("dashboard.profileTitle")}</h1>
        <p className="profile-lead">{t("dashboard.profileDescription")}</p>
        {selectedLanguage !== "en" && <p className="auth-translation-note" role="note">{t("settings.translationReview")}</p>}
        <dl className="profile-details">
          {profileFields.map(([label, value]) => (
            <div className="profile-detail" key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
          <div className="profile-detail">
            <dt>{t("dashboard.verification")}</dt>
            <dd>{user.emailVerifiedAt
              ? t("dashboard.verified", { date: new Intl.DateTimeFormat(selectedLanguage).format(new Date(user.emailVerifiedAt)) })
              : t("dashboard.notVerified")}</dd>
          </div>
        </dl>
      </section>
    </main>
  );
}

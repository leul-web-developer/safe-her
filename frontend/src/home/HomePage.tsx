import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { getApiHealth } from "../api/health";
import { BrandLogo } from "../components/BrandLogo";
import { PreferenceControls } from "../components/PreferenceControls";
import { resolveLanguage } from "../i18n";
import "./home.css";

type ApiState = "checking" | "online" | "offline";
type FeatureIconName = "book" | "cap" | "people" | "shield";

const navigation = [
  { key: "nav.home", href: "#home" },
  { key: "nav.modules", href: "#modules" },
  { key: "nav.scholarships", href: "#scholarships" },
  { key: "nav.support", href: "#protection" },
  { key: "nav.mentorship", href: "#mentorship" },
  { key: "nav.about", href: "#about" },
];

const heroFeatures: { key: string; icon: FeatureIconName }[] = [
  { key: "academic", icon: "book" },
  { key: "scholarships", icon: "cap" },
  { key: "leadership", icon: "people" },
  { key: "protection", icon: "shield" },
];

const galleryImages = [
  { image: "professional-01.png", key: "healthcare" },
  { image: "professional-02.png", key: "studentVoices" },
  { image: "professional-03.png", key: "students" },
  { image: "professional-04.png", key: "lecturers" },
  { image: "professional-05.png", key: "researchers" },
  { image: "professional-06.png", key: "leaders" },
  { image: "professional-07.png", key: "entrepreneurs" },
  { image: "professional-08.png", key: "engineers" },
];

const modules = [
  { id: "academics", number: "01", key: "academics", tone: "lilac" },
  { id: "mentorship", number: "02", key: "community", tone: "rose" },
  { id: "scholarships", number: "03", key: "scholarships", tone: "gold" },
  { id: "innovation", number: "04", key: "innovation", tone: "peach" },
  { id: "protection-module", number: "05", key: "protection", tone: "rose" },
  { id: "academy", number: "06", key: "academy", tone: "lilac" },
  { id: "careers", number: "07", key: "careers", tone: "gold" },
  { id: "institutions", number: "08", key: "institutions", tone: "peach" },
];

const impactMetrics = [
  "universities",
  "users",
  "mentors",
  "scholarships",
];

function FeatureIcon({ name }: { name: FeatureIconName }) {
  const paths: Record<FeatureIconName, string> = {
    book: "M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21V5.5Zm0 13A2.5 2.5 0 0 1 6.5 16H20M8 7h8M8 10h8",
    cap: "m2 9 10-5 10 5-10 5L2 9Zm4 2.5V16c2.8 2.4 9.2 2.4 12 0v-4.5M22 9v6",
    people: "M16 20v-1.5a4.5 4.5 0 0 0-4.5-4.5h-3A4.5 4.5 0 0 0 4 18.5V20m6-9a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm6-7.5a4 4 0 0 1 0 7.7m2 3.3a4.5 4.5 0 0 1 4 4.5V20",
    shield: "M12 3 20 6v5.5c0 5-3.4 8.3-8 10.5-4.6-2.2-8-5.5-8-10.5V6l8-3Zm-3.5 9 2.3 2.3 4.8-5",
  };

  return (
    <svg className="feature-icon-svg" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d={paths[name]} stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
    </svg>
  );
}

function HomePage() {
  const { t, i18n } = useTranslation();
  const [apiState, setApiState] = useState<ApiState>("checking");
  const [checking, setChecking] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const selectedLanguage = resolveLanguage(i18n.resolvedLanguage ?? i18n.language);

  const checkApi = useCallback(async (signal?: AbortSignal) => {
    setChecking(true);
    try {
      await getApiHealth(signal);
      setApiState("online");
    } catch {
      if (signal?.aborted) return;
      setApiState("offline");
    } finally {
      if (!signal?.aborted) setChecking(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void checkApi(controller.signal);
    return () => controller.abort();
  }, [checkApi]);

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <div className="site-shell">
      <header className="site-header">
        <Link className="brand-link" to="/" aria-label="SAFEHER home">
          <BrandLogo variant="header" alt="SAFEHER — Together We Rise. Together We Lead. Together We Are Safe." />
        </Link>
        <button
          className="mobile-menu-toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span className="sr-only">Toggle main navigation</span>
          <span aria-hidden="true">{menuOpen ? "×" : "☰"}</span>
        </button>
        <nav id="primary-navigation" className={`main-nav${menuOpen ? " is-open" : ""}`} aria-label={t("nav.home")}>
          {navigation.map((item, index) => (
            <a
              className={index === 0 ? "nav-link is-current" : "nav-link"}
              href={item.href}
              key={item.key}
              aria-current={index === 0 ? "page" : undefined}
              onClick={closeMenu}
            >
              {t(item.key)}
            </a>
          ))}
          <a className="nav-link mobile-report-link" href="#protection" onClick={closeMenu}>{t("nav.report")}</a>
          <PreferenceControls />
        </nav>
        <div className="site-header-actions">
          <a className="header-report" href="#protection"><span aria-hidden="true">♡</span> {t("nav.report")}</a>
          <Link className="header-login" to="/login">
            <span className="login-label-long">{t("nav.joinLogin")}</span>
            <span className="login-label-short">{t("nav.login")}</span>
          </Link>
        </div>
      </header>

      <main id="home">
        <section className="hero-section" aria-labelledby="hero-title">
          <div className="hero-backdrop-shape shape-one" aria-hidden="true" />
          <div className="hero-backdrop-shape shape-two" aria-hidden="true" />
          <div className="hero-inner">
            <div className="hero-copy">
              <p className="eyebrow"><span className="eyebrow-mark" aria-hidden="true">✦</span> {t("home.heroEyebrow")}</p>
              <h1 id="hero-title">
                <span className="hero-heading-line">{t("home.titleFirst")} </span>
                <span className="hero-heading-line">{t("home.titleSecond")} </span>
                <span className="hero-heading-line"><em>{t("home.titleThird")}</em></span>
              </h1>
              <p className="hero-slogan">{t("home.slogan")}</p>
              <p className="hero-description">{t("home.description")}</p>
              <div className="hero-actions">
                <a className="button button-primary" href="#modules">{t("home.explore")} <span aria-hidden="true">→</span></a>
                <a className="button button-outline" href="#protection"><span aria-hidden="true">♡</span> {t("home.immediateSupport")}</a>
              </div>
              <div className="hero-pillars" aria-label={t("home.focusAreas")}>
                <span>{t("home.education")}</span><span>{t("home.empowerment")}</span><span>{t("home.safety")}</span><span>{t("home.opportunity")}</span>
              </div>
              <div className={`api-status api-${apiState}`} role="status" aria-live="polite">
                <span className="status-dot" aria-hidden="true" />
                <span>
                  {apiState === "checking" && t("home.apiChecking")}
                  {apiState === "online" && t("home.apiOnline")}
                  {apiState === "offline" && t("home.apiOffline")}
                </span>
                {apiState === "offline" && (
                  <button className="retry-button" type="button" disabled={checking} onClick={() => void checkApi()}>
                    {checking ? t("home.apiChecking") : t("home.retry")}
                  </button>
                )}
              </div>
            </div>

            <div className="hero-visual">
              <div className="hero-orbit orbit-outer" aria-hidden="true" />
              <div className="hero-orbit orbit-inner" aria-hidden="true" />
              <div className="hero-photo-wrap">
                <img
                  className="hero-photo"
                  src="/images/homepage/graduate-hero.png"
                  alt={t("home.heroImageAlt")}
                  fetchPriority="high"
                />
              </div>
              <div className="hero-feature-stack">
                {heroFeatures.map((feature) => (
                  <div className="hero-feature-card" key={feature.key}>
                    <span className="hero-feature-icon"><FeatureIcon name={feature.icon} /></span>
                    <span><strong>{t(`home.features.${feature.key}.title`)}</strong><small>{t(`home.features.${feature.key}.detail`)}</small></span>
                  </div>
                ))}
              </div>
              <span className="hero-sparkle sparkle-one" aria-hidden="true">✦</span>
              <span className="hero-sparkle sparkle-two" aria-hidden="true">✧</span>
            </div>
          </div>
        </section>

        <section className="future-section" aria-labelledby="future-title">
          <div className="section-title section-title-centered">
            <span className="title-rule" aria-hidden="true" />
            <div>
              <h2 id="future-title">{t("home.futureTitle")}</h2>
              <p>{t("home.futureSubtitle")}</p>
            </div>
            <span className="title-rule" aria-hidden="true" />
          </div>
          <div className="future-gallery">
            {galleryImages.map((item) => (
              <figure className="future-card" key={item.image}>
                <img src={`/images/homepage/${item.image}`} alt={t(`home.gallery.${item.key}.alt`)} loading="lazy" decoding="async" />
                <figcaption>{t(`home.gallery.${item.key}.caption`)}</figcaption>
              </figure>
            ))}
          </div>
          <p className="gallery-note">{t("home.galleryNote")}</p>
        </section>

        <section className="about-section" id="about" aria-labelledby="about-title">
          <div className="about-mark" aria-hidden="true">SH</div>
          <div>
            <p className="eyebrow">{t("home.aboutEyebrow")}</p>
            <h2 id="about-title">{t("home.aboutTitle")}</h2>
            <p>{t("home.aboutDescription")}</p>
          </div>
          <Link className="text-arrow-link" to="/register">{t("home.joinCommunity")} <span aria-hidden="true">→</span></Link>
        </section>

        <section className="modules-section section-wrap" id="modules" aria-labelledby="modules-title">
          <div className="section-heading">
            <div>
              <p className="eyebrow">{t("home.modulesEyebrow")}</p>
              <h2 id="modules-title">{t("home.modulesTitle")}</h2>
            </div>
            <p>{t("home.modulesDescription")}</p>
          </div>
          <div className="module-grid">
            {modules.map((module) => (
              <article
                className={`module-card tone-${module.tone}`}
                id={module.id}
                key={module.id}
              >
                <span className="module-number">{module.number}</span>
                <span className="module-arrow" aria-hidden="true">↗</span>
                <h3>{t(`home.modules.${module.key}.title`)}</h3>
                <p>{t(`home.modules.${module.key}.description`)}</p>
              </article>
            ))}
          </div>
          <p className="module-note">{t("home.moduleLoginLead")} <Link to="/login">{t("nav.joinLogin")}</Link>. {t("home.moduleLoginTrail")}</p>
        </section>

        <section className="protection-section" id="protection" aria-labelledby="protection-title">
          <span className="protection-symbol" aria-hidden="true">♡</span>
          <div className="protection-copy">
            <p className="eyebrow">{t("home.protectionEyebrow")}</p>
            <h2 id="protection-title">{t("home.protectionTitle")}</h2>
            <p>{t("home.protectionBody")}</p>
          </div>
          <a className="button button-light" href="#protection-notice">{t("home.supportNoticeLink")} <span aria-hidden="true">→</span></a>
        </section>

        <section className="impact-section" id="impact" aria-labelledby="impact-title">
          <div className="impact-intro">
            <p className="eyebrow">{t("home.impactEyebrow")}</p>
            <h2 id="impact-title">{t("home.impactTitle")}</h2>
            <p>{t("home.impactDescription")}</p>
          </div>
          <div className="impact-grid">
            {impactMetrics.map((metric) => (
              <div className="impact-metric" key={metric}>
                <span className="impact-value" aria-label={t("home.metricUnavailable")}>—</span>
                <strong>{t(`home.metrics.${metric}`)}</strong>
                <small>{t("home.metricUnavailable")}</small>
              </div>
            ))}
          </div>
        </section>

        <section className="about-platform section-wrap" aria-labelledby="about-platform-title">
          <div>
            <p className="eyebrow">{t("home.ecosystemEyebrow")}</p>
            <h2 id="about-platform-title">{t("home.ecosystemTitle")}</h2>
          </div>
          <p>{t("home.ecosystemDescription")} <a href="#modules">{t("home.platformModules")}</a> {t("home.orSee")} <a href="#scholarships">{t("home.scholarshipOpportunities")}</a>.</p>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-main">
          <div className="footer-brand-column">
            <Link className="footer-logo-tile" to="/" aria-label="SAFEHER home">
              <BrandLogo variant="header" alt={t("common.slogan")} />
            </Link>
            <p>{t("home.footerAbout")}</p>
            <span className="footer-social-note">{t("home.socialPending")}</span>
          </div>
          <div className="footer-link-column">
            <h2>{t("home.quickLinks")}</h2>
            <a href="#home">{t("nav.home")}</a>
            <a href="#modules">{t("home.footerModules")}</a>
            <a href="#scholarships">{t("nav.scholarships")}</a>
            <a href="#mentorship">{t("nav.mentorship")}</a>
          </div>
          <div className="footer-link-column">
            <h2>{t("home.academicResources")}</h2>
            <a href="#academics">{t("home.learningTutorials")}</a>
            <a href="#scholarships">{t("home.opportunities")}</a>
            <a href="#academy">{t("home.modules.academy.title")}</a>
            <a href="#careers">{t("home.modules.careers.title")}</a>
          </div>
          <div className="footer-link-column">
            <h2>{t("home.supportHeading")}</h2>
            <a href="#protection">{t("home.reportIncident")}</a>
            <a href="#privacy-policy">{t("home.privacyPolicy")}</a>
            <a href="#terms-of-service">{t("home.terms")}</a>
            <a href="#protection-notice">{t("home.supportNotice")}</a>
          </div>
          <p className="footer-slogan">{t("common.slogan")}</p>
        </div>
        <div className="footer-notices">
          <div id="protection-notice">
            <strong>{t("home.supportNoticeTitle")}</strong>
            <p>{t("home.supportNoticeBody")}</p>
          </div>
          <div id="privacy-policy">
            <strong>{t("home.privacyTitle")}</strong>
            <p>{t("home.privacyBody")}</p>
          </div>
          <div id="terms-of-service">
            <strong>{t("home.termsTitle")}</strong>
            <p>{t("home.termsBody")}</p>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} SAFEHER. {t("home.copyright")}</span>
          <span>{t("home.footerSignoff")}</span>
          {selectedLanguage !== "en" && <span className="translation-review">{t("settings.translationReview")}</span>}
        </div>
      </footer>
    </div>
  );
}

export { HomePage };

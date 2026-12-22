import { useEffect, useState } from "react";

import {
  LANDING_LOCALES,
  SUPPORT_EMAIL,
  landingCopy,
  type LandingLocale,
} from "./copy";

const STORAGE_KEY = "t1astro-landing-lang";

function readStoredLocale(): LandingLocale {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "en" || stored === "my") {
      return stored;
    }
  } catch {
    // Ignore private-mode storage failures and keep Burmese as the default.
  }
  return "my";
}

export function App() {
  const [locale, setLocale] = useState<LandingLocale>("my");
  const copy = landingCopy[locale];

  useEffect(() => {
    setLocale(readStoredLocale());
  }, []);

  useEffect(() => {
    document.documentElement.lang = copy.htmlLang;
    document.title = copy.documentTitle;
    try {
      window.localStorage.setItem(STORAGE_KEY, locale);
    } catch {
      // Language still applies for this visit if storage is unavailable.
    }
  }, [copy.documentTitle, copy.htmlLang, locale]);

  return (
    <div className="page">
      <a className="skip-link" href="#main">
        {copy.skipToContent}
      </a>

      <header className="topbar">
        <div className="brand-lockup">
          <img
            className="brand-logo"
            src="/t1-astro-logo.png"
            alt="T1 Astro"
            width={48}
            height={48}
          />
          <p className="brand">{copy.brand}</p>
        </div>

        <div className="lang-switch" role="group" aria-label={copy.langLabel}>
          {LANDING_LOCALES.map((code) => (
            <button
              key={code}
              type="button"
              className={code === locale ? "lang-btn is-active" : "lang-btn"}
              aria-pressed={code === locale}
              onClick={() => setLocale(code)}
            >
              {code === "my" ? copy.langMy : copy.langEn}
            </button>
          ))}
        </div>
      </header>

      <main id="main" className="main">
        <section className="hero">
          <p className="kicker">{copy.kicker}</p>
          <h1>{copy.headline}</h1>
          <p className="lead">{copy.lead}</p>
        </section>

        <section className="cards" aria-label={copy.brand}>
          <article className="card">
            <h2>{copy.usersTitle}</h2>
            <p>{copy.usersBody}</p>
          </article>
          <article className="card">
            <h2>{copy.astrologersTitle}</h2>
            <p>{copy.astrologersBody}</p>
          </article>
        </section>

        <section className="privacy">
          <h2>{copy.privacyTitle}</h2>
          <p>{copy.privacyBody}</p>
          <p className="support">
            {copy.supportLabel}:{" "}
            <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
          </p>
        </section>
      </main>

      <footer className="footer">
        <p>{copy.footerNote}</p>
      </footer>
    </div>
  );
}

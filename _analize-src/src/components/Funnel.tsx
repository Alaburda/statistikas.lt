import type { ReactNode } from "react";
import { ARTICLES_URL, CONTACT_EMAIL, SERVICES_URL, SITE_URL, contactUrl } from "../site";
import { track } from "../analytics";
import { Cloud } from "./Cloud";

/** Outbound link: always a new tab (so the analysis isn't lost), optionally tracked. */
export function OutLink({
  href,
  location,
  className,
  children,
}: {
  href: string;
  /** analize_cta_click location; omit for untracked links. */
  location?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener"
      className={className}
      onClick={location ? () => track("analize_cta_click", { location }) : undefined}
    >
      {children}
    </a>
  );
}

/** Link to the contact form, tagged with where in the app the visitor came from. */
export function ContactLink({
  source,
  className,
  children,
}: {
  source: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <OutLink href={contactUrl(source)} location={source} className={className}>
      {children}
    </OutLink>
  );
}

/** Closing call to action in a sparse shape cloud, shown after the analysis blocks. */
export function CtaPanel() {
  return (
    <section className="cta-panel" aria-labelledby="cta-title">
      <Cloud density={0.6} seed={41} />
      <div className="cta-body">
        <span className="eyebrow">Statistikos konsultacijos</span>
        <h2 id="cta-title">Reikia daugiau nei kelių testų?</h2>
        <ul>
          <li>rezultatų interpretacija ir aprašymas darbui ar publikacijai</li>
          <li>tinkamo metodo parinkimas</li>
          <li>imties dydžio skaičiavimas</li>
          <li>atsakymai recenzentams</li>
        </ul>
        <p className="cta-price">
          Konsultacija nuo 50 € / val. · pirmas 30 min. pokalbis nemokamas
        </p>
        <div className="cta-actions">
          <ContactLink source="cta" className="cta-btn">
            Aptarkime jūsų analizę →
          </ContactLink>
          <a className="cta-mail" href={`mailto:${CONTACT_EMAIL}`}>
            {CONTACT_EMAIL}
          </a>
        </div>
      </div>
    </section>
  );
}

/** Dismissible (non-blocking) banner shown once a Word report has been downloaded:
 *  the one moment in the working area that gets a small shape cloud. */
export function ExportToast({ onClose }: { onClose: () => void }) {
  return (
    <div className="export-toast" role="status">
      <span className="toast-cloud" aria-hidden="true">
        <Cloud density={0.35} seed={53} />
      </span>
      <div>
        <strong>Ataskaita atsisiųsta.</strong> Norite, kad statistikas peržiūrėtų rezultatus prieš
        pateikiant?{" "}
        <ContactLink source="eksportas" className="toast-link">
          Paklauskite statistiko →
        </ContactLink>
      </div>
      <button className="toast-close" onClick={onClose} aria-label="Uždaryti pranešimą" title="Uždaryti">
        ✕
      </button>
    </div>
  );
}

export function SiteFooter() {
  return (
    <footer className="foot">
      <p>
        Duomenys apdorojami tik jūsų naršyklėje ir niekur nesiunčiami. Demonstraciniai duomenys:
        MASS::birthwt, AER::CPS1985 (R) ir sintetinė studentų apklausa.
      </p>
      <nav className="foot-links" aria-label="Svetainės nuorodos">
        <OutLink href={SITE_URL}>Statistikas.lt</OutLink>
        <OutLink href={SERVICES_URL}>Paslaugos</OutLink>
        <OutLink href={ARTICLES_URL}>Straipsniai</OutLink>
        <OutLink href={`${SITE_URL}/spss-alternatyva.html`}>SPSS alternatyva</OutLink>
        <ContactLink source="footer">Susisiekti</ContactLink>
        <a href="#slapukai">Slapukai</a>
      </nav>
    </footer>
  );
}

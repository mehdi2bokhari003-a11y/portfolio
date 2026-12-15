/** Legal notice, in both languages. */
import type { Metadata } from "next";
import { Footer } from "@/components/layout/Footer";
import { Fill, LegalPage } from "@/components/layout/LegalPage";
import { alternates } from "@/components/layout/SiteShell";
import { legal } from "@/data/legal";
import { site } from "@/data/site";
import { type Lang, paths } from "@/lib/lang";
import { whatsappDisplay } from "@/lib/whatsapp";

export const legalMetadata = (lang: Lang): Metadata => ({
  title: lang === "fr" ? `Mentions légales — ${site.brand}` : `Legal notice — ${site.brand}`,
  description:
    lang === "fr"
      ? `Mentions légales du site ${site.brand}, développement web freelance à Tanger.`
      : `Legal notice of the ${site.brand} website, freelance web development in Tangier.`,
  alternates: alternates(paths.legal, lang),
});

export function LegalNoticePage({ lang }: { lang: Lang }) {
  const mail = <a href={`mailto:${site.email}`}>{site.email}</a>;
  return (
    <>
      {lang === "fr" ? (
        <LegalPage lang={lang} title="Mentions légales" updated={legal.updated.fr}>
          <section>
            <h2>Éditeur</h2>
            <p>
              {site.brand}, exploité par {site.name}, développeur web freelance.
              <br />
              Statut&nbsp;: {site.legalStatus.fr}.
              <br />
              {site.location.fr}.
              <br />
              Email&nbsp;: {mail} · WhatsApp&nbsp;: {whatsappDisplay()}
            </p>
          </section>
          <section>
            <h2>Directeur de la publication</h2>
            <p>{site.name}.</p>
          </section>
          <section>
            <h2>Hébergement</h2>
            <p>
              <Fill lang={lang} value={legal.host} />
            </p>
          </section>
          <section>
            <h2>Contenu et propriété intellectuelle</h2>
            <p>
              Les textes, le design et le code de ce site appartiennent à {site.name} ({site.brand}), sauf mention contraire. Les captures et aperçus des
              sites de clients restent la propriété de leurs propriétaires. Les projets marqués «&nbsp;Projet concept&nbsp;» sont des démonstrations
              créées pour des entreprises fictives&nbsp;: les noms et les chiffres sont des exemples.
            </p>
          </section>
          <section>
            <h2>Données personnelles</h2>
            <p>
              Voir la <a href={paths.privacy.fr}>politique de confidentialité</a>.
            </p>
          </section>
        </LegalPage>
      ) : (
        <LegalPage lang={lang} title="Legal notice" updated={legal.updated.en}>
          <section>
            <h2>Publisher</h2>
            <p>
              {site.brand}, operated by {site.name}, freelance web developer.
              <br />
              Status: {site.legalStatus.en}.
              <br />
              {site.location.en}.
              <br />
              Email: {mail} · WhatsApp: {whatsappDisplay()}
            </p>
          </section>
          <section>
            <h2>Publication director</h2>
            <p>{site.name}.</p>
          </section>
          <section>
            <h2>Hosting</h2>
            <p>
              <Fill lang={lang} value={legal.host} />
            </p>
          </section>
          <section>
            <h2>Content and intellectual property</h2>
            <p>
              The texts, design and code of this website belong to {site.name} ({site.brand}), unless stated otherwise. Screenshots and previews of client
              websites remain the property of their owners. Projects marked &quot;Concept project&quot; are demonstrations built for fictitious
              businesses: names and figures are examples.
            </p>
          </section>
          <section>
            <h2>Personal data</h2>
            <p>
              See the <a href={paths.privacy.en}>privacy policy</a>.
            </p>
          </section>
        </LegalPage>
      )}
      <Footer lang={lang} />
    </>
  );
}

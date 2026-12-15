/**
 * Privacy policy, in both languages. "Cookies and tracking" lists everything the site keeps in the
 * browser: update it whenever something new is stored (sessionStorage, localStorage, cookies).
 */
import type { Metadata } from "next";
import { Footer } from "@/components/layout/Footer";
import { Fill, LegalPage } from "@/components/layout/LegalPage";
import { alternates } from "@/components/layout/SiteShell";
import { legal } from "@/data/legal";
import { site } from "@/data/site";
import { type Lang, localize, paths } from "@/lib/lang";

export const privacyMetadata = (lang: Lang): Metadata => ({
  title: lang === "fr" ? `Politique de confidentialité — ${site.brand}` : `Privacy policy — ${site.brand}`,
  description:
    lang === "fr"
      ? `Comment ${site.brand} traite vos données personnelles (loi marocaine 09-08).`
      : `How ${site.brand} handles your personal data (Moroccan law 09-08).`,
  alternates: alternates(paths.privacy, lang),
});

export function PrivacyPage({ lang }: { lang: Lang }) {
  const mail = <a href={`mailto:${site.email}`}>{site.email}</a>;
  const cndp = (
    <a href="https://www.cndp.ma" target="_blank" rel="noopener noreferrer">
      www.cndp.ma
    </a>
  );
  const retention = <Fill lang={lang} value={localize(legal.dataRetention, lang)} />;
  return (
    <>
      {lang === "fr" ? (
        <LegalPage lang={lang} title="Confidentialité" updated={legal.updated.fr}>
          <section>
            <p>
              Cette page explique comment vos données personnelles sont traitées quand vous visitez ce site ou que vous me contactez, conformément à la
              loi marocaine 09-08 relative à la protection des personnes physiques à l&apos;égard du traitement des données à caractère personnel.
            </p>
          </section>
          <section>
            <h2>Responsable du traitement</h2>
            <p>
              {site.name} ({site.brand}), {site.location.fr}. Contact&nbsp;: {mail}.
            </p>
          </section>
          <section>
            <h2>Quelles données, et pourquoi</h2>
            <p>
              Ce site n&apos;a ni formulaire de contact ni compte. Quand vous me contactez par WhatsApp ou par email, je reçois les informations que vous
              choisissez d&apos;envoyer&nbsp;: en général votre nom, votre numéro ou votre adresse email, le nom de votre entreprise et votre message. Je
              les utilise uniquement pour vous répondre et suivre votre demande. Elles ne sont jamais vendues ni partagées à des fins publicitaires.
            </p>
          </section>
          <section>
            <h2>Durée de conservation</h2>
            <p>{retention}</p>
          </section>
          <section>
            <h2>Cookies et suivi</h2>
            <p>
              Ce site n&apos;utilise aucun cookie publicitaire ou de suivi, ni aucune mesure d&apos;audience. Il garde seulement deux informations dans
              votre navigateur, qui ne me sont jamais envoyées&nbsp;:
            </p>
            <ul>
              <li>
                si vous avez déjà vu l&apos;écran de chargement pendant votre visite (stockage de session, effacé quand vous fermez l&apos;onglet)&nbsp;;
              </li>
              <li>
                la version choisie, «&nbsp;Client&nbsp;» ou «&nbsp;Recruteur&nbsp;», pour la retrouver à votre prochaine visite (stockage local, gardé
                jusqu&apos;à ce que vous effaciez les données du site dans votre navigateur).
              </li>
            </ul>
            <p>La langue n&apos;est pas enregistrée&nbsp;: chaque langue a sa propre adresse. Les polices et les vidéos d&apos;aperçu sont hébergées par ce site.</p>
            <p>
              Certains aperçus de projets affichent le vrai site du projet dans la page. Ces sites sont gérés par leurs propriétaires et ont leur propre
              politique de confidentialité. Les démos de ce site (projets concept) peuvent aussi garder des données d&apos;exemple, comme un panier, dans
              votre navigateur.
            </p>
          </section>
          <section>
            <h2>Hébergement</h2>
            <p>
              Comme pour tout site, l&apos;hébergeur conserve des journaux techniques (par exemple les adresses IP) pour la sécurité. Hébergeur&nbsp;:{" "}
              <Fill lang={lang} value={legal.host} />
            </p>
          </section>
          <section>
            <h2>Vos droits</h2>
            <p>
              Selon la loi 09-08, vous pouvez demander à consulter, corriger ou supprimer vos données, et vous opposer à leur traitement. Écrivez à&nbsp;:
            </p>
            <ul>
              <li>{mail}</li>
            </ul>
            <p>
              Vous pouvez aussi contacter la CNDP (Commission nationale de contrôle de la protection des données à caractère personnel)&nbsp;: {cndp}.
            </p>
          </section>
        </LegalPage>
      ) : (
        <LegalPage lang={lang} title="Privacy policy" updated={legal.updated.en}>
          <section>
            <p>
              This policy explains how your personal data is handled when you visit this website or contact me, in accordance with Moroccan law 09-08 on
              the protection of individuals with regard to the processing of personal data.
            </p>
          </section>
          <section>
            <h2>Data controller</h2>
            <p>
              {site.name} ({site.brand}), {site.location.en}. Contact: {mail}.
            </p>
          </section>
          <section>
            <h2>What data, and why</h2>
            <p>
              This website has no contact form and no account. When you contact me by WhatsApp or email, I receive the information you choose to send:
              usually your name, phone number or email address, your business name and your message. I use it only to answer you and follow up on your
              request. It is never sold or shared for advertising.
            </p>
          </section>
          <section>
            <h2>How long it is kept</h2>
            <p>{retention}</p>
          </section>
          <section>
            <h2>Cookies and tracking</h2>
            <p>
              This website uses no advertising or tracking cookies and no analytics. It only keeps two things in your browser, which are never sent to me:
            </p>
            <ul>
              <li>whether you have already seen the loading screen during your visit (session storage, deleted when you close the tab);</li>
              <li>
                the version you chose, &quot;Client&quot; or &quot;Recruiter&quot;, to find it again on your next visit (local storage, kept until you clear
                this site&apos;s data in your browser).
              </li>
            </ul>
            <p>The language is not stored: each language has its own address. Fonts and preview videos are served by this website itself.</p>
            <p>
              Some project previews show the live website of that project inside the page. Those websites are run by their owners and have their own
              privacy policies. The demos on this website (concept projects) may also keep sample data, such as a cart, in your browser.
            </p>
          </section>
          <section>
            <h2>Hosting</h2>
            <p>
              Like any website, the host keeps technical logs (such as IP addresses) for security. Host: <Fill lang={lang} value={legal.host} />
            </p>
          </section>
          <section>
            <h2>Your rights</h2>
            <p>Under law 09-08, you can ask to access, correct or delete your data, and object to its processing. Write to:</p>
            <ul>
              <li>{mail}</li>
            </ul>
            <p>
              You can also contact the CNDP (Commission nationale de contrôle de la protection des données à caractère personnel): {cndp}.
            </p>
          </section>
        </LegalPage>
      )}
      <Footer lang={lang} />
    </>
  );
}

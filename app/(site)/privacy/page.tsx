import type { Metadata } from "next";
import { Footer } from "@/components/layout/Footer";
import { Fill, LegalPage } from "@/components/layout/LegalPage";
import { legal } from "@/data/legal";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: `Privacy policy — ${site.brand}`,
  description: `How ${site.brand} handles your personal data (Moroccan law 09-08).`,
  alternates: { canonical: "/privacy" },
};

export default function Privacy() {
  return (
    <>
      <LegalPage title="Privacy policy" updated={legal.updated}>
        <section>
          <p>
            This policy explains how your personal data is handled when you visit this website or contact me, in accordance with Moroccan law
            09-08 on the protection of individuals with regard to the processing of personal data.
          </p>
        </section>
        <section>
          <h2>Data controller</h2>
          <p>
            {site.name} ({site.brand}), {site.location}. Contact: <a href={`mailto:${site.email}`}>{site.email}</a>.
          </p>
        </section>
        <section>
          <h2>What data, and why</h2>
          <p>
            This website has no contact form and no account. When you contact me by WhatsApp or email, I receive the information you choose to
            send: usually your name, phone number or email address, your business name and your message. I use it only to answer you and follow
            up on your request. It is never sold or shared for advertising.
          </p>
        </section>
        <section>
          <h2>How long it is kept</h2>
          <p>
            <Fill value={legal.dataRetention} />
          </p>
        </section>
        <section>
          <h2>Cookies and tracking</h2>
          <p>
            This website uses no advertising or tracking cookies and no analytics. It only stores, in your browser, whether you have already seen
            the loading screen during your visit (session storage, deleted when you close the tab). Fonts and preview videos are served by this
            website itself.
          </p>
          <p>
            Some project previews show the live website of that project inside the page. Those websites are run by their owners and have their own
            privacy policies.
          </p>
        </section>
        <section>
          <h2>Hosting</h2>
          <p>
            Like any website, the host keeps technical logs (such as IP addresses) for security. Host: <Fill value={legal.host} />
          </p>
        </section>
        <section>
          <h2>Your rights</h2>
          <p>Under law 09-08, you can ask to access, correct or delete your data, and object to its processing. Write to:</p>
          <ul>
            <li>
              <a href={`mailto:${site.email}`}>{site.email}</a>
            </li>
          </ul>
          <p>
            You can also contact the CNDP (Commission nationale de contrôle de la protection des données à caractère personnel):{" "}
            <a href="https://www.cndp.ma" target="_blank" rel="noopener noreferrer">
              www.cndp.ma
            </a>
            .
          </p>
        </section>
      </LegalPage>
      <Footer />
    </>
  );
}

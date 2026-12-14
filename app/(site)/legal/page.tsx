import type { Metadata } from "next";
import { Footer } from "@/components/layout/Footer";
import { Fill, LegalPage } from "@/components/layout/LegalPage";
import { legal } from "@/data/legal";
import { site } from "@/data/site";
import { whatsappDisplay } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: `Legal notice — ${site.brand}`,
  description: `Legal notice of the ${site.brand} website, freelance web development in Tangier.`,
  alternates: { canonical: "/legal" },
};

export default function LegalNotice() {
  return (
    <>
      <LegalPage title="Legal notice" updated={legal.updated}>
        <section>
          <h2>Publisher</h2>
          <p>
            {site.brand}, operated by {site.name}, freelance web developer.
            <br />
            Status: {site.legalStatus}.
            <br />
            {site.location}.
            <br />
            Email: <a href={`mailto:${site.email}`}>{site.email}</a> · WhatsApp: {whatsappDisplay()}
          </p>
        </section>
        <section>
          <h2>Publication director</h2>
          <p>{site.name}.</p>
        </section>
        <section>
          <h2>Hosting</h2>
          <p>
            <Fill value={legal.host} />
          </p>
        </section>
        <section>
          <h2>Content and intellectual property</h2>
          <p>
            The texts, design and code of this website belong to {site.name} ({site.brand}), unless stated otherwise. Screenshots and previews of client
            websites remain the property of their owners. Projects marked &quot;Concept project&quot; are
            demonstrations built for fictitious businesses: names and figures are examples.
          </p>
        </section>
        <section>
          <h2>Personal data</h2>
          <p>
            See the <a href="/privacy">privacy policy</a>.
          </p>
        </section>
      </LegalPage>
      <Footer />
    </>
  );
}

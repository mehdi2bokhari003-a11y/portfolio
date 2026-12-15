import { Footer } from "@/components/layout/Footer";
import { About } from "@/components/sections/About";
import { Contact } from "@/components/sections/Contact";
import { Experience } from "@/components/sections/Experience";
import { Faq } from "@/components/sections/Faq";
import { Process } from "@/components/sections/Process";
import { Reviews } from "@/components/sections/Reviews";
import { Services } from "@/components/sections/Services";
import { Hero } from "@/components/sections/Hero";
import { Skills } from "@/components/sections/Skills";
import { Work } from "@/components/sections/Work";
import { projectLink } from "@/components/ui/ProjectCard";
import { site } from "@/data/site";
import { skills } from "@/data/skills";
import { getProjects } from "@/data/projects";
import { canEmbed } from "@/lib/frameable";
import { type Lang, paths } from "@/lib/lang";
import { siteUrl } from "@/lib/siteUrl";
import { existsSync } from "node:fs";
import { join } from "node:path";

/**
 * Structured data: the person (for recruiters) and the freelance service (for local search:
 * "website design Tangier"), linked together.
 */
const person = {
  "@type": "Person",
  "@id": `${siteUrl}/#person`,
  name: site.name,
  url: `${siteUrl}/`,
  email: `mailto:${site.email}`,
  jobTitle: site.role.en,
  // Same description in English and French (language-tagged values)
  description: [
    { "@value": site.seo.en.description, "@language": "en" },
    { "@value": site.seo.fr.description, "@language": "fr" },
  ],
  address: { "@type": "PostalAddress", addressLocality: "Tangier", addressCountry: "MA" },
  alumniOf: { "@type": "CollegeOrUniversity", name: site.school },
  hasCredential: { "@type": "EducationalOccupationalCredential", name: `${site.degree.en} (${site.graduationYear})` },
  knowsAbout: [...skills.rowA, ...skills.rowB],
  sameAs: [site.links.linkedin],
};

const service = (lang: Lang) => ({
  "@type": "ProfessionalService",
  name: site.brand,
  alternateName: lang === "fr" ? `${site.brand} — Développeur web à Tanger` : `${site.brand} — Web developer in Tangier`,
  url: `${siteUrl}${paths.home[lang]}`,
  email: site.email,
  telephone: `+${site.whatsapp}`,
  description: site.seo[lang].description,
  address: { "@type": "PostalAddress", addressLocality: "Tangier", addressCountry: "MA" },
  areaServed: ["Tangier", "Tetouan", "M'diq", "Asilah", "Morocco"].map((name) => ({ "@type": "Place", name })),
  priceRange: lang === "fr" ? "À partir de 3 500 DH" : "From 3,500 DH",
  founder: { "@id": `${siteUrl}/#person` },
});

/** The home page, in one language: "/" (English) and "/fr" (French). */
export async function HomePage({ lang }: { lang: Lang }) {
  const jsonLd = { "@context": "https://schema.org", "@graph": [person, service(lang)] };
  // Which live sites accept being shown in an iframe on this domain (checked while prerendering)
  const embeddable = Object.fromEntries(
    await Promise.all(
      getProjects(lang).map(async (p) => {
        const link = projectLink(p);
        return [p.slug, link ? await canEmbed(link, siteUrl) : false] as const;
      }),
    ),
  );

  const hasCv = existsSync(join(process.cwd(), "public", site.cv));

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <main id="main">
        <Hero lang={lang} hasCv={hasCv} />
        <About />
        <Work embeddable={embeddable} />
        {/* Client view: what I offer and how it goes. Recruiter view: skills and the path. */}
        <div className="for-client">
          <Services />
          <Process lang={lang} />
        </div>
        <div className="for-recruiter">
          <Skills />
          <Experience hasCv={hasCv} />
        </div>
        <Reviews lang={lang} />
        <div className="for-client">
          <Faq lang={lang} />
        </div>
        <Contact hasCv={hasCv} />
      </main>
      <Footer lang={lang} />
    </>
  );
}

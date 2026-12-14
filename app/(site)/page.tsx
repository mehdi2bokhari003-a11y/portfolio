import { Footer } from "@/components/layout/Footer";
import { About } from "@/components/sections/About";
import { Contact } from "@/components/sections/Contact";
import { Experience } from "@/components/sections/Experience";
import { Faq } from "@/components/sections/Faq";
import { Process } from "@/components/sections/Process";
import { Services } from "@/components/sections/Services";
import { Hero } from "@/components/sections/Hero";
import { Skills } from "@/components/sections/Skills";
import { Work } from "@/components/sections/Work";
import { projectLink } from "@/components/ui/ProjectCard";
import { site } from "@/data/site";
import { skills } from "@/data/skills";
import { projects } from "@/data/projects";
import { canEmbed } from "@/lib/frameable";
import { siteUrl } from "@/lib/siteUrl";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { isTodo } from "@/lib/todo";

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
  jobTitle: site.role,
  // Same description in English and French (language-tagged values)
  description: [
    { "@value": site.seo.description, "@language": "en" },
    { "@value": site.seo.descriptionFr, "@language": "fr" },
  ],
  address: { "@type": "PostalAddress", addressLocality: "Tangier", addressCountry: "MA" },
  alumniOf: { "@type": "CollegeOrUniversity", name: site.school },
  hasCredential: { "@type": "EducationalOccupationalCredential", name: `${site.degree} (${site.graduationYear})` },
  knowsAbout: [...skills.rowA, ...skills.rowB],
  sameAs: [site.links.github, site.links.linkedin].filter((l) => !isTodo(l)),
};

const service = {
  "@type": "ProfessionalService",
  name: site.brand,
  alternateName: `${site.brand} — Web developer in Tangier`,
  url: `${siteUrl}/`,
  email: site.email,
  telephone: `+${site.whatsapp}`,
  description: site.seo.description,
  address: { "@type": "PostalAddress", addressLocality: "Tangier", addressCountry: "MA" },
  areaServed: ["Tangier", "Tetouan", "M'diq", "Asilah", "Morocco"].map((name) => ({ "@type": "Place", name })),
  priceRange: "From 3,500 DH",
  founder: { "@id": `${siteUrl}/#person` },
};

const jsonLd = { "@context": "https://schema.org", "@graph": [person, service] };

export default async function Home() {
  // Which live sites accept being shown in an iframe on this domain (checked while prerendering)
  const embeddable = Object.fromEntries(
    await Promise.all(
      projects.map(async (p) => {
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
        <Hero hasCv={hasCv} />
        <About />
        <Work embeddable={embeddable} />
        {/* Client view: what I offer and how it goes. Recruiter view: skills and the path. */}
        <div className="for-client">
          <Services />
          <Process />
        </div>
        <div className="for-recruiter">
          <Skills />
          <Experience hasCv={hasCv} />
        </div>
        <div className="for-client">
          <Faq />
        </div>
        <Contact hasCv={hasCv} />
      </main>
      <Footer />
    </>
  );
}

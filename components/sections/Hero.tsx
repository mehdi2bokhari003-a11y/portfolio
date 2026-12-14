/**
 * Hero. Server component: its line-by-line reveal is pure CSS (.reveal-line
 * in globals.css), so the title — the page's LCP element — never waits for JS.
 * The client / recruiter switch changes the badge, the text and the buttons (lib/mode.ts).
 */
import { AnchorLink } from "@/components/ui/AnchorLink";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { ModeSwitch } from "@/components/ui/ModeSwitch";
import { SplitText } from "@/components/ui/SplitText";
import { WhatsAppIcon } from "@/components/ui/WhatsAppButton";
import { site } from "@/data/site";
import { whatsappLink } from "@/lib/whatsapp";

export function Hero({ hasCv }: { hasCv: boolean }) {
  return (
    // Phone: content from the top, ~85 % of the screen (title, text, buttons and email all in the first screen).
    // Tablet / desktop: full screen, content at the bottom.
    <section
      id="top"
      aria-labelledby="hero-title"
      className="relative flex min-h-[85svh] flex-col justify-start overflow-hidden px-5 pt-24 pb-10 md:min-h-[100svh] md:justify-end md:px-10 md:pt-28 md:pb-14">
      {/* Giant outlined word in the background (decorative) */}
      <span
        aria-hidden="true"
        className="text-outline pointer-events-none absolute top-[8%] -right-[3vw] hidden font-display text-[26vw] leading-none uppercase select-none md:block"
      >
        Dev
      </span>

      <div className="relative mx-auto w-full max-w-[1800px]">
        <ModeSwitch className="fade-in-late mb-5 md:mb-6" />
        <br />
        {site.openToWork && (
          <p className="for-client fade-in-late mb-6 inline-flex items-center gap-2.5 rounded-full border border-cream/20 px-3.5 py-1.5 font-mono text-xs tracking-[0.15em] uppercase">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-60 motion-reduce:animate-none" />
              <span className="relative inline-flex size-2 rounded-full bg-accent" />
            </span>
            Available for new projects
          </p>
        )}
        <p className="for-recruiter fade-in-late mb-6 inline-flex items-center gap-2.5 rounded-full border border-cream/20 px-3.5 py-1.5 font-mono text-xs tracking-[0.15em] uppercase">
          <span className="relative inline-flex size-2 rounded-full bg-[#28c840]" />
          Open to full-stack roles
        </p>

        {/* Always exactly 2 lines (one block per line, nowrap): sizes checked from 360 to 1920 px */}
        <h1 id="hero-title" className="font-display text-[15.5vw] leading-[0.9] tracking-tight whitespace-nowrap uppercase md:text-[10vw]">
          <SplitText mode="lines" accentLines={[1]} text={"From idea to\nproduction."} />
        </h1>

        <div className="fade-in-late mt-8 grid gap-8 md:mt-12 md:grid-cols-[1.2fr_1fr] md:items-end">
          <p className="for-client max-w-xl text-lg leading-relaxed text-cream/75 md:text-xl">
            {site.role} based in {site.location}. I build fast websites and web applications for businesses, from a
            free mockup to launch and follow-up.
          </p>
          <p className="for-recruiter max-w-xl text-lg leading-relaxed text-cream/75 md:text-xl">
            {site.degree} ({site.school}, {site.graduationYear}). I ship full-stack apps to production with Next.js, NestJS and PostgreSQL, for real
            clients and their users every day.
          </p>

          <div className="flex flex-col gap-5 md:items-end">
            <div className="flex flex-wrap gap-3">
              <MagneticButton>
                <AnchorLink href="#work" className="inline-flex rounded-full bg-cream px-6 py-3.5 font-semibold text-ink transition-colors hover:bg-accent">
                  View my work
                </AnchorLink>
              </MagneticButton>
              {hasCv && (
                <MagneticButton className="for-recruiter">
                  <a
                    href={site.cv}
                    download
                    className="inline-flex rounded-full bg-accent px-6 py-3.5 font-semibold text-ink transition-colors hover:bg-cream"
                  >
                    Download CV <span aria-hidden="true">&nbsp;↓</span>
                  </a>
                </MagneticButton>
              )}
              <MagneticButton className="for-client">
                <a
                  href={whatsappLink("Hello Mehdi, I'd like to talk about a website.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-cream/30 px-6 py-3.5 font-semibold transition-colors hover:border-cream"
                >
                  <WhatsAppIcon className="size-5" /> Chat on WhatsApp
                </a>
              </MagneticButton>
            </div>
            <a
              href={`mailto:${site.email}`}
              className="inline-flex min-h-11 items-center font-mono text-sm text-cream/75 underline-offset-4 hover:text-cream hover:underline"
            >
              {site.email}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

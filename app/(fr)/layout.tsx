import { SiteShell, siteMetadata, siteViewport } from "@/components/layout/SiteShell";

export const metadata = siteMetadata("fr");
export const viewport = siteViewport;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell lang="fr">{children}</SiteShell>;
}

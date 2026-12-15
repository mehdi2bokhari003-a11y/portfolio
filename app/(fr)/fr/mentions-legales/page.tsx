import { LegalNoticePage, legalMetadata } from "@/components/pages/LegalNoticePage";

export const metadata = legalMetadata("fr");

export default function Page() {
  return <LegalNoticePage lang="fr" />;
}

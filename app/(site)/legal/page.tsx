import { LegalNoticePage, legalMetadata } from "@/components/pages/LegalNoticePage";

export const metadata = legalMetadata("en");

export default function Page() {
  return <LegalNoticePage lang="en" />;
}

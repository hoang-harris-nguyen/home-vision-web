import { FinalCtaSection } from "@/components/marketing/final-cta-section";
import { getMarketingCopy } from "@/i18n/marketing-copy";

const vi = getMarketingCopy("vi");
export const Default = () => <FinalCtaSection locale="vi" copy={vi} entryHref="/get-started" />;

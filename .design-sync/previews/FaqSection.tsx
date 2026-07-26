import { FaqSection } from "@/components/marketing/faq-section";
import { getMarketingCopy } from "@/i18n/marketing-copy";

const vi = getMarketingCopy("vi");
export const Default = () => <FaqSection copy={vi} />;

import { ProcessSection } from "@/components/marketing/process-section";
import { getMarketingCopy } from "@/i18n/marketing-copy";

const vi = getMarketingCopy("vi");
export const Default = () => <ProcessSection copy={vi} />;

import { PathsSection } from "@/components/marketing/paths-section";
import { getMarketingCopy } from "@/i18n/marketing-copy";

const vi = getMarketingCopy("vi");
export const Default = () => <PathsSection copy={vi} />;

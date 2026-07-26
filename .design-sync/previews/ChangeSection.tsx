import { ChangeSection } from "@/components/marketing/change-section";
import { getMarketingCopy } from "@/i18n/marketing-copy";

const vi = getMarketingCopy("vi");
export const Default = () => <ChangeSection copy={vi} />;

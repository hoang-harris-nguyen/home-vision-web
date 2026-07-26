import { MarketingHeader } from "@/components/marketing/marketing-header";
import { getMarketingCopy } from "@/i18n/marketing-copy";

const vi = getMarketingCopy("vi");
export const Default = () => <MarketingHeader locale="vi" copy={vi} entryHref="/get-started" />;

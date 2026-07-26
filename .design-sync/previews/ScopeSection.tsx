import { ScopeSection } from "@/components/marketing/scope-section";
import { getMarketingCopy } from "@/i18n/marketing-copy";

const vi = getMarketingCopy("vi");
export const Default = () => <ScopeSection copy={vi} />;

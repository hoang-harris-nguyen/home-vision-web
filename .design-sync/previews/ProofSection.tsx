import { ProofSection } from "@/components/marketing/proof-section";
import { getMarketingCopy } from "@/i18n/marketing-copy";

const vi = getMarketingCopy("vi");
export const Default = () => <ProofSection copy={vi} />;

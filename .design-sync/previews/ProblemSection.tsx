import { ProblemSection } from "@/components/marketing/problem-section";
import { getMarketingCopy } from "@/i18n/marketing-copy";

const vi = getMarketingCopy("vi");
export const Default = () => <ProblemSection copy={vi} />;

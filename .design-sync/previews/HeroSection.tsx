import { HeroSection } from "@/components/marketing/hero-section";
import { getMarketingCopy } from "@/i18n/marketing-copy";

const vi = getMarketingCopy("vi");
const en = getMarketingCopy("en");

export const Default = () => <HeroSection locale="vi" copy={vi} entryHref="/get-started" />;
export const English = () => <HeroSection locale="en" copy={en} entryHref="/en/get-started" />;

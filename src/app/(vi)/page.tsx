import { ConsoleDashboard } from "@/components/console/console-dashboard";
import { MarketingPage } from "@/components/marketing/marketing-page";

export default function Home() {
  return (
    <ConsoleDashboard
      anonymousFallback={<MarketingPage locale="vi" entryHref="/console" />}
    />
  );
}

import { viSystemCopy } from "@/i18n/locales/vi/system";

export default function ReviewLoading() {
  return (
    <main aria-busy="true" aria-label={viSystemCopy.reviewLoadingLabel}>
      <p>{viSystemCopy.reviewLoading}</p>
    </main>
  );
}

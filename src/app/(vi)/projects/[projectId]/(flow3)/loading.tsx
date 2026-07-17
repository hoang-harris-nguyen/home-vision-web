import { viSystemCopy } from "@/i18n/locales/vi/system";

export default function Flow3Loading() {
  return (
    <main aria-busy="true" aria-label={viSystemCopy.projectLoadingLabel}>
      <p>{viSystemCopy.projectLoading}</p>
    </main>
  );
}

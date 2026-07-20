"use client";

import Script from "next/script";
import { enSystemCopy } from "@/i18n/locales/en/system";
import { themeInitializer } from "@/lib/theme";

export default function GlobalError({
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  return (
    <html lang="en">
    <body suppressHydrationWarning>
        <main>
          <h1>{enSystemCopy.errorTitle}</h1>
          <p>{enSystemCopy.errorBody}</p>
          <button type="button" onClick={unstable_retry}>
            {enSystemCopy.retry}
          </button>
        </main>
        <Script id="error-theme-initializer" strategy="beforeInteractive">
          {themeInitializer}
        </Script>
      </body>
    </html>
  );
}

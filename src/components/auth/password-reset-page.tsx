"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getAuthCopy } from "@/i18n/auth-copy";
import { useLocalePreference } from "@/lib/locale-preference";
import { PasswordResetForm } from "./password-reset-form";
import { PasswordResetRequestForm } from "./password-reset-request-form";
import { AuthPageHeader } from "./auth-page-header";
import styles from "./registration.module.css";

export function PasswordResetPage() {
  const copy = getAuthCopy(useLocalePreference("vi"));
  const [hasToken, setHasToken] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setHasToken(window.location.hash.startsWith("#token="));
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);
  return (
    <div>
      <AuthPageHeader />
      <main className={styles.shell}>
        <section className={styles.context} aria-labelledby="password-reset-title">
          <p className={styles.eyebrow}>{copy.eyebrow}</p>
          <h1 id="password-reset-title">
            {hasToken ? copy.passwordResetTitle : copy.passwordResetRequestTitle}
          </h1>
          <p>{hasToken ? copy.passwordResetBody : copy.passwordResetRequestBody}</p>
          <Link href="/login">{copy.login}</Link>
        </section>
        <section
          className={styles.formPanel}
          aria-label={hasToken ? copy.passwordResetTitle : copy.passwordResetRequestTitle}
        >
          {hasToken ? <PasswordResetForm /> : <PasswordResetRequestForm />}
        </section>
      </main>
    </div>
  );
}

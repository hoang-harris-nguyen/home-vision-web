"use client";

import Link from "next/link";
import { getAuthCopy } from "@/i18n/auth-copy";
import { useLocalePreference } from "@/lib/locale-preference";
import { LoginForm } from "./login-form";
import styles from "./registration.module.css";

export function LoginPageView() {
  const copy = getAuthCopy(useLocalePreference("vi"));

  return (
    <main className={styles.shell}>
      <section className={styles.context} aria-labelledby="login-title">
        <p className={styles.eyebrow}>{copy.eyebrow}</p>
        <h1 id="login-title">{copy.loginTitle}</h1>
        <p>{copy.loginBody}</p>
        <Link href="/register">{copy.backToRegister}</Link>
      </section>
      <section className={styles.formPanel} aria-label={copy.login}>
        <LoginForm />
      </section>
    </main>
  );
}

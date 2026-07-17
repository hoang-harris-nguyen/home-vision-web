"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ApiRequestError, createApiClient } from "@/api/client/api-client";
import { browserApiClient } from "@/api/client/browser-api-client";
import { viAuthCopy } from "@/i18n/locales/vi/auth";
import styles from "./registration.module.css";

type VerificationClient = Pick<
  ReturnType<typeof createApiClient>,
  "verifyEmail" | "getSession"
>;

export function EmailVerification({
  client = browserApiClient,
}: {
  client?: VerificationClient;
}) {
  const [state, setState] = useState<
    "loading" | "success" | "invalid" | "rate-limited"
  >("loading");

  useEffect(() => {
    const token = window.location.hash.startsWith("#token=")
      ? window.location.hash.slice("#token=".length)
      : undefined;
    window.history.replaceState(
      null,
      document.title,
      `${window.location.pathname}${window.location.search}`,
    );
    const sessionRequest = token
      ? client.verifyEmail({ token })
      : client.getSession();
    void sessionRequest.then(
      () => setState("success"),
      (error: unknown) => {
        setState(
          error instanceof ApiRequestError && error.status === 429
            ? "rate-limited"
            : "invalid",
        );
      },
    );
  }, [client]);

  return (
    <main className={styles.shell}>
      <section className={styles.context} aria-labelledby="verification-title">
        <p className={styles.eyebrow}>Home Vision</p>
        <h1 id="verification-title">{viAuthCopy.verificationTitle}</h1>
        <p>{viAuthCopy.introduction}</p>
        <Link href="/auth/register">{viAuthCopy.back}</Link>
      </section>
      <section className={styles.formPanel} aria-live="polite">
        {state === "loading" ? <p>{viAuthCopy.verificationLoading}</p> : null}
        {state === "success" ? (
          <div className={styles.success} role="status">
            <span aria-hidden="true">01</span>
            <h2>{viAuthCopy.verificationSuccessTitle}</h2>
            <p>{viAuthCopy.verificationSuccessBody}</p>
            <Link href="/bat-dau/home-dna">{viAuthCopy.continueToHomeDna}</Link>
          </div>
        ) : null}
        {state === "invalid" ? (
          <p role="alert" className={styles.alert}>
            {viAuthCopy.verificationInvalid}
          </p>
        ) : null}
        {state === "rate-limited" ? (
          <p role="alert" className={styles.alert}>
            {viAuthCopy.verificationRateLimited}
          </p>
        ) : null}
      </section>
    </main>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ApiRequestError, createApiClient } from "@/api/client/api-client";
import { browserApiClient } from "@/api/client/browser-api-client";
import { getAuthCopy } from "@/i18n/auth-copy";
import { useLocalePreference } from "@/lib/locale-preference";
import styles from "./registration.module.css";
import { AuthPageHeader } from "./auth-page-header";

type VerificationClient = Pick<
  ReturnType<typeof createApiClient>,
  "verifyEmail" | "getSession"
> &
  Partial<Pick<ReturnType<typeof createApiClient>, "requestEmailVerification">>;

export function EmailVerification({
  client = browserApiClient,
}: {
  client?: VerificationClient;
}) {
  const copy = getAuthCopy(useLocalePreference("vi"));
  const [state, setState] = useState<
    "loading" | "success" | "invalid" | "rate-limited"
  >("loading");
  const [email, setEmail] = useState("");
  const [resendMessage, setResendMessage] = useState<string>();
  const [resendPending, setResendPending] = useState(false);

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

  async function resend() {
    if (!client.requestEmailVerification || !email.trim()) return;
    setResendPending(true);
    setResendMessage(undefined);
    try {
      await client.requestEmailVerification({ email: email.trim() });
      setResendMessage(copy.resendVerificationSuccess);
    } catch {
      setResendMessage(copy.genericError);
    } finally {
      setResendPending(false);
    }
  }

  return (
    <div>
      <AuthPageHeader />
      <main className={styles.shell}>
      <section className={styles.context} aria-labelledby="verification-title">
        <p className={styles.eyebrow}>{copy.eyebrow}</p>
        <h1 id="verification-title">{copy.verificationTitle}</h1>
        <p>{copy.introduction}</p>
        <Link href="/register">{copy.back}</Link>
      </section>
      <section className={styles.formPanel} aria-live="polite">
        {state === "loading" ? <p>{copy.verificationLoading}</p> : null}
        {state === "success" ? (
          <div className={styles.success} role="status">
            <span aria-hidden="true">01</span>
            <h2>{copy.verificationSuccessTitle}</h2>
            <p>{copy.verificationSuccessBody}</p>
            <Link href="/get-started/home-dna">{copy.continueToHomeDna}</Link>
          </div>
        ) : null}
        {state === "invalid" ? (
          <>
            <p role="alert" className={styles.alert}>{copy.verificationInvalid}</p>
            {client.requestEmailVerification ? (
              <form onSubmit={(event) => { event.preventDefault(); void resend(); }}>
                <div className={styles.field}>
                  <label htmlFor="verification-resend-email">{copy.emailLabel}</label>
                  <input
                    id="verification-resend-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                  />
                </div>
                {resendMessage ? <p role="status">{resendMessage}</p> : null}
                <button type="submit" disabled={resendPending || !email.trim()}>
                  {resendPending ? copy.submitting : copy.resendVerification}
                </button>
              </form>
            ) : null}
          </>
        ) : null}
        {state === "rate-limited" ? (
          <p role="alert" className={styles.alert}>
            {copy.verificationRateLimited}
          </p>
        ) : null}
      </section>
      </main>
    </div>
  );
}

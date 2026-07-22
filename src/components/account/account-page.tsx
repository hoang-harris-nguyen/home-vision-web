"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ApiRequestError, createApiClient } from "@/api/client/api-client";
import { browserApiClient } from "@/api/client/browser-api-client";
import { ConsoleShell } from "@/components/console/console-shell";
import { viConsoleCopy } from "@/i18n/locales/vi/console";
import styles from "./account-page.module.css";

type AccountClient = Pick<
  ReturnType<typeof createApiClient>,
  "getSession" | "endSession"
>;
type Session = Awaited<ReturnType<AccountClient["getSession"]>>;
type AccountState =
  | { status: "loading" }
  | { status: "ready"; session: Session }
  | { status: "anonymous" | "error" };

const copy = viConsoleCopy.account;

export function AccountPage({
  client = browserApiClient,
  onSignedOut = () => window.location.assign("/"),
}: {
  client?: AccountClient;
  onSignedOut?: () => void;
}) {
  const [state, setState] = useState<AccountState>({ status: "loading" });
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    void client
      .getSession({ signal: controller.signal })
      .then((session) => {
        if (active) setState({ status: "ready", session });
      })
      .catch((error: unknown) => {
        if (!active || controller.signal.aborted) return;
        setState(
          error instanceof ApiRequestError && error.status === 401
            ? { status: "anonymous" }
            : { status: "error" },
        );
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, [client]);

  async function logout() {
    setLoggingOut(true);
    setLogoutError(false);
    try {
      await client.endSession();
      onSignedOut();
    } catch {
      setLogoutError(true);
    } finally {
      setLoggingOut(false);
    }
  }

  if (state.status === "loading") {
    return <main className={styles.loading} aria-busy="true" aria-label={copy.loadingLabel}><span /><span /></main>;
  }
  if (state.status !== "ready") {
    const anonymous = state.status === "anonymous";
    return (
      <main className={styles.message}>
        <p className={styles.eyebrow}>{copy.eyebrow}</p>
        <h1>{anonymous ? copy.anonymousTitle : copy.errorTitle}</h1>
        <p>{anonymous ? copy.anonymousBody : copy.errorBody}</p>
        <Link href={anonymous ? "/login" : "/console"}>{anonymous ? copy.signInAgain : copy.backToConsole}</Link>
      </main>
    );
  }

  const { account, expiresAt } = state.session;
  return (
    <ConsoleShell
      activePage="account"
      account={{ displayName: account.displayName, email: account.email }}
      loggingOut={loggingOut}
      logoutError={logoutError}
      onLogout={() => void logout()}
    >
      <header className={styles.header}>
        <p className={styles.eyebrow}>{copy.eyebrow}</p>
        <h1>{copy.title}</h1>
        <p>{copy.body}</p>
      </header>

      <section className={styles.section} aria-labelledby="identity-title">
        <div className={styles.sectionHeading}><span>01</span><h2 id="identity-title">{copy.identityTitle}</h2></div>
        <dl>
          <div><dt>{copy.displayNameLabel}</dt><dd>{account.displayName || copy.unnamed}</dd></div>
          <div><dt>{copy.emailLabel}</dt><dd>{account.email}</dd></div>
          <div><dt>{copy.statusLabel}</dt><dd>{copy.activeStatus}</dd></div>
        </dl>
      </section>

      <section className={styles.section} aria-labelledby="security-title">
        <div className={styles.sectionHeading}><span>02</span><h2 id="security-title">{copy.securityTitle}</h2></div>
        <div className={styles.securityRow}>
          <div><strong>{copy.passwordLabel}</strong><p>{copy.passwordBody}</p></div>
          <Link href="/reset-password">{copy.resetPassword}</Link>
        </div>
        <div className={styles.securityRow}>
          <div><strong>{copy.sessionLabel}</strong><p>{copy.expires(formatDateTime(expiresAt))}</p></div>
          <button type="button" disabled={loggingOut} onClick={() => void logout()}>{loggingOut ? copy.loggingOut : copy.logout}</button>
        </div>
      </section>
    </ConsoleShell>
  );
}

function formatDateTime(value: string): string {
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

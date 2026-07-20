"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ApiRequestError, createApiClient } from "@/api/client/api-client";
import { browserApiClient } from "@/api/client/browser-api-client";
import { authSessionCopy } from "@/i18n/locales/auth-session";
import { useLocalePreference } from "@/lib/locale-preference";
import styles from "./auth-session-controls.module.css";

type SessionClient = Pick<
  ReturnType<typeof createApiClient>,
  "getSession" | "endSession"
>;
type SessionState =
  | { status: "checking" }
  | { status: "signed-out" }
  | { status: "signed-in"; displayName: string };

export function AuthSessionControls({
  locale = "vi",
  client = browserApiClient,
}: {
  locale?: "vi" | "en";
  client?: SessionClient;
}) {
  const activeLocale = useLocalePreference(locale);
  const copy = authSessionCopy[activeLocale];
  const [state, setState] = useState<SessionState>({ status: "checking" });
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    let active = true;
    void client.getSession().then(
      (session) => {
        if (active) setState({ status: "signed-in", displayName: session.account.displayName || session.account.email });
      },
      (error: unknown) => {
        if (!active) return;
        // 401 is the normal anonymous state; other failures stay generic.
        if (error instanceof ApiRequestError || error instanceof Error) {
          setState({ status: "signed-out" });
        }
      },
    );
    return () => {
      active = false;
    };
  }, [client]);

  async function logout() {
    setLoggingOut(true);
    try {
      await client.endSession();
    } catch {
      // A revoked/expired session is already signed out from the user's view.
    } finally {
      setState({ status: "signed-out" });
      setLoggingOut(false);
    }
  }

  if (state.status === "checking") {
    return <span className={styles.status} role="status">{copy.checking}</span>;
  }
  if (state.status === "signed-in") {
    return (
      <div className={styles.controls} aria-label={state.displayName}>
        <span className={styles.status} role="status">{state.displayName}</span>
        <button type="button" onClick={() => void logout()} disabled={loggingOut}>
          {loggingOut ? copy.loggingOut : copy.logout}
        </button>
      </div>
    );
  }
  return (
    <div className={styles.controls}>
      <span className={styles.status} role="status">{copy.signedOut}</span>
      <Link href="/login">{copy.login}</Link>
    </div>
  );
}

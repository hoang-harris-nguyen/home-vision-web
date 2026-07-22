import Link from "next/link";
import type { ReactNode } from "react";
import { viConsoleCopy } from "@/i18n/locales/vi/console";
import { ConsoleBrand } from "./console-brand";
import styles from "./console-dashboard.module.css";

export function ConsoleShell({
  activePage,
  account,
  loggingOut = false,
  logoutError,
  onLogout = () => undefined,
  children,
}: {
  activePage: "overview" | "account";
  account?: { displayName: string; email: string };
  loggingOut?: boolean;
  logoutError?: boolean;
  onLogout?: () => void;
  children: ReactNode;
}) {
  const copy = viConsoleCopy.shell;
  const displayName = account?.displayName || account?.email;
  const overviewHref = account ? "/" : "/console";
  return (
    <div className={styles.consoleShell}>
      <aside className={styles.sidebar}>
        <ConsoleBrand />
        <nav aria-label={copy.navigationLabel}>
          <Link
            className={activePage === "overview" ? styles.activeNav : undefined}
            href={overviewHref}
            aria-current={activePage === "overview" ? "page" : undefined}
          >
            {copy.overview}
          </Link>
          <Link href={`${overviewHref}#projects`}>{copy.projects}</Link>
          <Link href={`${overviewHref}#membership`}>{copy.membership}</Link>
          <Link
            className={activePage === "account" ? styles.activeNav : undefined}
            href={account ? "/console/account" : "/login"}
            aria-current={account && activePage === "account" ? "page" : undefined}
          >
            {copy.account}
          </Link>
        </nav>
        <div className={styles.account}>
          {account ? <span>{displayName}</span> : <span>{copy.guestMode}</span>}
          {account ? <small>{account.email}</small> : null}
          {!account ? (
            <Link className={styles.loginAction} href="/login">{copy.signIn}</Link>
          ) : logoutError ? (
            <div className={styles.logoutError} role="alert" aria-label={copy.logoutErrorLabel}>
              <span>{copy.logoutError}</span>
              <button onClick={onLogout} type="button">{copy.retryLogout}</button>
            </div>
          ) : (
            <button disabled={loggingOut} onClick={onLogout} type="button">
              {loggingOut ? copy.loggingOut : copy.logout}
            </button>
          )}
        </div>
      </aside>
      <main className={styles.main} id="main-content">{children}</main>
    </div>
  );
}

import Link from "next/link";
import type { ReactNode } from "react";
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
  const displayName = account?.displayName || account?.email;
  const overviewHref = account ? "/" : "/console";
  return (
    <div className={styles.consoleShell}>
      <aside className={styles.sidebar}>
        <ConsoleBrand />
        <nav aria-label="Điều hướng console">
          <Link
            className={activePage === "overview" ? styles.activeNav : undefined}
            href={overviewHref}
            aria-current={activePage === "overview" ? "page" : undefined}
          >
            Tổng quan
          </Link>
          <Link href={`${overviewHref}#projects`}>Dự án</Link>
          <Link href={`${overviewHref}#membership`}>Gói &amp; phạm vi</Link>
          <Link
            className={activePage === "account" ? styles.activeNav : undefined}
            href={account ? "/console/account" : "/login"}
            aria-current={account && activePage === "account" ? "page" : undefined}
          >
            Tài khoản
          </Link>
        </nav>
        <div className={styles.account}>
          {account ? <span>{displayName}</span> : <span>Chế độ khách</span>}
          {account ? <small>{account.email}</small> : null}
          {!account ? (
            <Link className={styles.loginAction} href="/login">Đăng nhập</Link>
          ) : logoutError ? (
            <div className={styles.logoutError} role="alert" aria-label="Chưa thể đăng xuất">
              <span>Chưa thể đăng xuất.</span>
              <button onClick={onLogout} type="button">Thử đăng xuất lại</button>
            </div>
          ) : (
            <button disabled={loggingOut} onClick={onLogout} type="button">
              {loggingOut ? "Đang đăng xuất…" : "Đăng xuất"}
            </button>
          )}
        </div>
      </aside>
      <main className={styles.main} id="main-content">{children}</main>
    </div>
  );
}

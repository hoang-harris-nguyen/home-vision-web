import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./console-dashboard.module.css";

export function ConsoleShell({
  activePage,
  account,
  loggingOut,
  logoutError,
  onLogout,
  children,
}: {
  activePage: "overview" | "account";
  account: { displayName: string; email: string };
  loggingOut: boolean;
  logoutError?: boolean;
  onLogout: () => void;
  children: ReactNode;
}) {
  const displayName = account.displayName || account.email;
  return (
    <div className={styles.consoleShell}>
      <aside className={styles.sidebar}>
        <Link className={styles.brand} href="/" aria-label="Home Vision — Trang chủ">
          <span aria-hidden="true">HV</span>
          <strong>HOME VISION</strong>
        </Link>
        <nav aria-label="Điều hướng console">
          <Link
            className={activePage === "overview" ? styles.activeNav : undefined}
            href="/console"
            aria-current={activePage === "overview" ? "page" : undefined}
          >
            Tổng quan
          </Link>
          <Link href="/console#projects">Dự án</Link>
          <Link href="/console#membership">Gói &amp; phạm vi</Link>
          <Link
            className={activePage === "account" ? styles.activeNav : undefined}
            href="/console/account"
            aria-current={activePage === "account" ? "page" : undefined}
          >
            Tài khoản
          </Link>
        </nav>
        <div className={styles.account}>
          <span>{displayName}</span>
          <small>{account.email}</small>
          {logoutError ? (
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

"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ApiRequestError, createApiClient } from "@/api/client/api-client";
import { browserApiClient } from "@/api/client/browser-api-client";
import { ConsoleShell } from "@/components/console/console-shell";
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
    return <main className={styles.loading} aria-busy="true" aria-label="Đang tải tài khoản"><span /><span /></main>;
  }
  if (state.status !== "ready") {
    const anonymous = state.status === "anonymous";
    return (
      <main className={styles.message}>
        <p className={styles.eyebrow}>CONSOLE / TÀI KHOẢN</p>
        <h1>{anonymous ? "Phiên đăng nhập đã hết hạn" : "Chưa thể mở tài khoản"}</h1>
        <p>{anonymous ? "Đăng nhập lại để quản lý tài khoản của bạn." : "Dữ liệu của bạn vẫn an toàn. Vui lòng thử lại sau."}</p>
        <Link href={anonymous ? "/login" : "/console"}>{anonymous ? "Đăng nhập lại" : "Về console"}</Link>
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
        <p className={styles.eyebrow}>CONSOLE / TÀI KHOẢN</p>
        <h1>Tài khoản của bạn</h1>
        <p>Thông tin đăng nhập và phiên hiện tại của Home Vision.</p>
      </header>

      <section className={styles.section} aria-labelledby="identity-title">
        <div className={styles.sectionHeading}><span>01</span><h2 id="identity-title">Danh tính</h2></div>
        <dl>
          <div><dt>Tên hiển thị</dt><dd>{account.displayName || "Chưa đặt tên"}</dd></div>
          <div><dt>Email</dt><dd>{account.email}</dd></div>
          <div><dt>Trạng thái</dt><dd>Tài khoản đang hoạt động</dd></div>
        </dl>
      </section>

      <section className={styles.section} aria-labelledby="security-title">
        <div className={styles.sectionHeading}><span>02</span><h2 id="security-title">Bảo mật</h2></div>
        <div className={styles.securityRow}>
          <div><strong>Mật khẩu</strong><p>Dùng quy trình xác minh email hiện có để thay đổi an toàn.</p></div>
          <Link href="/reset-password">Đặt lại mật khẩu</Link>
        </div>
        <div className={styles.securityRow}>
          <div><strong>Phiên hiện tại</strong><p>Hết hạn {formatDateTime(expiresAt)}.</p></div>
          <button type="button" disabled={loggingOut} onClick={() => void logout()}>{loggingOut ? "Đang đăng xuất phiên này…" : "Đăng xuất phiên này"}</button>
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

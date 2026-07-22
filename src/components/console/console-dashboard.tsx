"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ApiRequestError, createApiClient } from "@/api/client/api-client";
import { browserApiClient } from "@/api/client/browser-api-client";
import {
  projectStageLabel,
} from "@/components/project-flow/project-navigation";
import { ConsoleBrand } from "./console-brand";
import { ConsoleShell } from "./console-shell";
import styles from "./console-dashboard.module.css";

type ConsoleClient = Pick<
  ReturnType<typeof createApiClient>,
  "getSession" | "listProjects" | "endSession"
>;
type Session = Awaited<ReturnType<ConsoleClient["getSession"]>>;
type ProjectPage = Awaited<ReturnType<ConsoleClient["listProjects"]>>;
type ProjectSummary = ProjectPage["items"][number];
type ConsoleState =
  | { status: "loading" }
  | { status: "anonymous" }
  | { status: "error" }
  | { status: "ready"; session: Session; page: ProjectPage };

const homeTypeLabels: Record<ProjectSummary["homeType"], string> = {
  townhouse: "Nhà phố",
  villa: "Biệt thự",
  apartment: "Căn hộ",
  renovation: "Cải tạo",
  other: "Loại nhà khác",
};

export function ConsoleDashboard({
  client = browserApiClient,
  onSignedOut = () => window.location.assign("/"),
  anonymousFallback,
  allowGuest = false,
}: {
  client?: ConsoleClient;
  onSignedOut?: () => void;
  anonymousFallback?: React.ReactNode;
  allowGuest?: boolean;
}) {
  const [state, setState] = useState<ConsoleState>({ status: "loading" });
  const [loadingMore, setLoadingMore] = useState(false);
  const [pageError, setPageError] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    void client
      .getSession({ signal: controller.signal })
      .then(async (session) => {
        const page = await client.listProjects(
          { limit: 20 },
          { signal: controller.signal },
        );
        if (active) setState({ status: "ready", session, page });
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

  async function loadMore() {
    if (state.status !== "ready" || !state.page.pageInfo.nextCursor) return;
    setLoadingMore(true);
    setPageError(false);
    try {
      const page = await client.listProjects({
        limit: 20,
        cursor: state.page.pageInfo.nextCursor,
      }, {});
      setState({
        ...state,
        page: { ...page, items: [...state.page.items, ...page.items] },
      });
    } catch {
      setPageError(true);
    } finally {
      setLoadingMore(false);
    }
  }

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

  if (state.status === "loading") return <ConsoleLoading />;
  if (state.status === "anonymous") {
    if (anonymousFallback) return anonymousFallback;
    if (allowGuest) return <GuestConsole />;
    return (
      <ConsoleMessage
        title="Phiên đăng nhập đã hết hạn"
        body="Đăng nhập lại để xem các dự án của bạn."
        action={<Link href="/login">Đăng nhập lại</Link>}
      />
    );
  }
  if (state.status === "error") {
    return (
      <ConsoleMessage
        title="Chưa thể mở console"
        body="Dữ liệu của bạn vẫn an toàn. Vui lòng tải lại trang sau ít phút."
        action={<button onClick={() => window.location.reload()}>Tải lại</button>}
      />
    );
  }

  const displayName = state.session.account.displayName || state.session.account.email;
  return (
    <ConsoleShell
      activePage="overview"
      account={{ displayName, email: state.session.account.email }}
      loggingOut={loggingOut}
      logoutError={logoutError}
      onLogout={() => void logout()}
    >
        <header className={styles.pageHeader}>
          <div>
            <p className={styles.eyebrow}>CONSOLE / TỔNG QUAN</p>
            <h1>Xin chào, {displayName}</h1>
            <p>Tiếp tục nơi gia đình bạn đã dừng lại.</p>
          </div>
          <Link className={styles.primaryAction} href="/get-started">
            Tạo dự án mới
          </Link>
        </header>

        <ProjectList
          projects={state.page.items}
          hasNextPage={state.page.pageInfo.hasNextPage}
          loadingMore={loadingMore}
          pageError={pageError}
          onLoadMore={() => void loadMore()}
        />
        <MembershipPanel />
    </ConsoleShell>
  );
}

function ProjectList({
  projects,
  hasNextPage,
  loadingMore,
  pageError,
  onLoadMore,
  createHref = "/get-started",
}: {
  projects: ProjectSummary[];
  hasNextPage: boolean;
  loadingMore: boolean;
  pageError: boolean;
  onLoadMore: () => void;
  createHref?: string;
}) {
  return (
    <section className={styles.section} id="projects" aria-labelledby="projects-title">
      <div className={styles.sectionHeading}>
        <div>
          <p className={styles.index}>01</p>
          <h2 id="projects-title">Dự án của bạn</h2>
        </div>
        <span>{projects.length} dự án đang hiển thị</span>
      </div>
      {projects.length === 0 ? (
        <div className={styles.emptyState}>
          <p className={styles.emptyMark} aria-hidden="true">⌂</p>
          <h3>Chưa có dự án nào</h3>
          <p>Bắt đầu bằng vài câu hỏi ngắn để xác định dự án có phù hợp hay không.</p>
          <Link className={styles.secondaryAction} href={createHref}>
            Bắt đầu dự án đầu tiên
          </Link>
        </div>
      ) : (
        <ol className={styles.projectList}>
          {projects.map((project) => (
            <li key={project.id}>
              <div className={styles.projectIdentity}>
                <span>{homeTypeLabels[project.homeType]}</span>
                <h3>{project.name}</h3>
              </div>
              <div className={styles.projectMeta}>
                <span>{projectStageLabel(project.stage)}</span>
                <small>Cập nhật {formatDate(project.updatedAt)}</small>
              </div>
              <Link
                href={`/projects/${encodeURIComponent(project.id)}`}
                aria-label={`Tiếp tục ${project.name}`}
              >
                Tiếp tục <span aria-hidden="true">↗</span>
              </Link>
            </li>
          ))}
        </ol>
      )}
      {pageError ? <p className={styles.inlineError} role="alert">Chưa tải được trang tiếp theo.</p> : null}
      {hasNextPage ? (
        <button className={styles.loadMore} disabled={loadingMore} onClick={onLoadMore} type="button">
          {loadingMore ? "Đang tải…" : "Xem thêm dự án"}
        </button>
      ) : null}
    </section>
  );
}

function GuestConsole() {
  return (
    <ConsoleShell activePage="overview">
      <header className={styles.pageHeader}>
        <div>
          <p className={styles.eyebrow}>CONSOLE / TỔNG QUAN</p>
          <h1>Console dự án</h1>
          <p>Khám phá không gian làm việc. Đăng nhập khi bạn muốn tạo và lưu dự án.</p>
        </div>
        <Link className={styles.primaryAction} href="/login">
          Tạo dự án mới
        </Link>
      </header>
      <ProjectList
        projects={[]}
        hasNextPage={false}
        loadingMore={false}
        pageError={false}
        onLoadMore={() => undefined}
        createHref="/login"
      />
      <MembershipPanel />
    </ConsoleShell>
  );
}

function MembershipPanel() {
  return (
    <section className={styles.section} id="membership" aria-labelledby="membership-title">
      <div className={styles.sectionHeading}>
        <div>
          <p className={styles.index}>02</p>
          <h2 id="membership-title">Gói thành viên</h2>
        </div>
        <span>Không phải đăng ký theo năm</span>
      </div>
      <div className={styles.membershipGrid}>
        <article className={styles.currentPlan}>
          <p>ĐANG SỬ DỤNG</p>
          <h3>Free Explorer</h3>
          <strong>0₫</strong>
          <ul>
            <li>Tối đa 3 dự án lưu trữ</li>
            <li>1 dự án tạo nội dung tại một thời điểm</li>
            <li>4 đầu ra khám phá ban đầu</li>
          </ul>
        </article>
        <article className={styles.futurePlan}>
          <p>SẮP RA MẮT</p>
          <h3>Clarity</h3>
          <strong>299K <small>/ 30 ngày / dự án</small></strong>
          <ul>
            <li>Phân tích Deep đầy đủ</li>
            <li>Hai phương án có logic rõ ràng</li>
            <li>Thay đổi có kiểm soát và bản xuất gia đình</li>
          </ul>
          <button disabled type="button">Sắp mở</button>
          <small>Không phát sinh thanh toán ở bước này.</small>
        </article>
      </div>
    </section>
  );
}

function ConsoleLoading() {
  return (
    <main className={styles.loading} aria-busy="true" aria-label="Đang tải console">
      <span />
      <span />
      <span />
    </main>
  );
}

function ConsoleMessage({ title, body, action }: { title: string; body: string; action: React.ReactNode }) {
  return (
    <main className={styles.message}>
      <ConsoleBrand />
      <p className={styles.eyebrow}>CONSOLE</p>
      <h1>{title}</h1>
      <p>{body}</p>
      <div className={styles.messageAction}>{action}</div>
    </main>
  );
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(value));
}

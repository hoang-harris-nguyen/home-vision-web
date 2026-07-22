"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ApiRequestError, createApiClient } from "@/api/client/api-client";
import { browserApiClient } from "@/api/client/browser-api-client";
import { viConsoleCopy } from "@/i18n/locales/vi/console";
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

const copy = viConsoleCopy.dashboard;
const homeTypeLabels = copy.homeTypes satisfies Record<ProjectSummary["homeType"], string>;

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
        title={copy.anonymousTitle}
        body={copy.anonymousBody}
        action={<Link href="/login">{copy.signInAgain}</Link>}
      />
    );
  }
  if (state.status === "error") {
    return (
      <ConsoleMessage
        title={copy.errorTitle}
        body={copy.errorBody}
        action={<button onClick={() => window.location.reload()}>{copy.reload}</button>}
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
            <p className={styles.eyebrow}>{copy.eyebrow}</p>
            <h1>{copy.greeting(displayName)}</h1>
            <p>{copy.welcomeBack}</p>
          </div>
          <Link className={styles.primaryAction} href="/get-started">
            {copy.createProject}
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
          <h2 id="projects-title">{copy.projectsTitle}</h2>
        </div>
        <span>{copy.projectCount(projects.length)}</span>
      </div>
      {projects.length === 0 ? (
        <div className={styles.emptyState}>
          <p className={styles.emptyMark} aria-hidden="true">⌂</p>
          <h3>{copy.emptyTitle}</h3>
          <p>{copy.emptyBody}</p>
          <Link className={styles.secondaryAction} href={createHref}>
            {copy.emptyAction}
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
                <small>{copy.updated(formatDate(project.updatedAt))}</small>
              </div>
              <Link
                href={`/projects/${encodeURIComponent(project.id)}`}
                aria-label={copy.continueProject(project.name)}
              >
                {copy.continue} <span aria-hidden="true">↗</span>
              </Link>
            </li>
          ))}
        </ol>
      )}
      {pageError ? <p className={styles.inlineError} role="alert">{copy.nextPageError}</p> : null}
      {hasNextPage ? (
        <button className={styles.loadMore} disabled={loadingMore} onClick={onLoadMore} type="button">
          {loadingMore ? copy.loadingMore : copy.loadMore}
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
          <p className={styles.eyebrow}>{copy.eyebrow}</p>
          <h1>{copy.guestTitle}</h1>
          <p>{copy.guestBody}</p>
        </div>
        <Link className={styles.primaryAction} href="/login">
          {copy.createProject}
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
          <h2 id="membership-title">{copy.membershipTitle}</h2>
        </div>
        <span>{copy.membershipNote}</span>
      </div>
      <div className={styles.membershipGrid}>
        <article className={styles.currentPlan}>
          <p>{copy.currentPlanEyebrow}</p>
          <h3>{copy.currentPlanName}</h3>
          <strong>{copy.currentPlanPrice}</strong>
          <ul>{copy.currentPlanFeatures.map((feature) => <li key={feature}>{feature}</li>)}</ul>
        </article>
        <article className={styles.futurePlan}>
          <p>{copy.futurePlanEyebrow}</p>
          <h3>{copy.futurePlanName}</h3>
          <strong>{copy.futurePlanPrice} <small>{copy.futurePlanPeriod}</small></strong>
          <ul>{copy.futurePlanFeatures.map((feature) => <li key={feature}>{feature}</li>)}</ul>
          <button disabled type="button">{copy.comingSoon}</button>
          <small>{copy.paymentNote}</small>
        </article>
      </div>
    </section>
  );
}

function ConsoleLoading() {
  return (
    <main className={styles.loading} aria-busy="true" aria-label={copy.loadingLabel}>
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
      <p className={styles.eyebrow}>{copy.messageEyebrow}</p>
      <h1>{title}</h1>
      <p>{body}</p>
      <div className={styles.messageAction}>{action}</div>
    </main>
  );
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(value));
}

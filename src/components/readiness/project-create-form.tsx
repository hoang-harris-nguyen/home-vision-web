"use client";

import Link from "next/link";
import { FormEvent, useEffect, useRef, useState } from "react";
import { ApiRequestError, createApiClient } from "@/api/client/api-client";
import { browserApiClient } from "@/api/client/browser-api-client";
import type { components } from "@/api/generated/schema";
import { getReadinessContent } from "@/i18n/locales/vi/readiness";
import type { Locale } from "@/lib/i18n";
import styles from "./readiness.module.css";

type ReadinessAnswers = components["schemas"]["ReadinessAnswersDto"];
type ProjectClient = Pick<
  ReturnType<typeof createApiClient>,
  "getSession" | "createProject"
>;

const PRIVACY_POLICY_VERSION = "privacy-v1.0";

type ProjectCreateFormProps = {
  client?: ProjectClient;
  locale: Locale;
  readiness: ReadinessAnswers;
  onCreated: (projectId: string) => void;
};

export function ProjectCreateForm({
  client = browserApiClient,
  locale,
  readiness,
  onCreated,
}: ProjectCreateFormProps) {
  const copy = getReadinessContent(locale).ui.createProject;
  const [sessionState, setSessionState] = useState<
    "checking" | "anonymous" | "authenticated"
  >("checking");
  const [name, setName] = useState("");
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [conceptBoundaryAccepted, setConceptBoundaryAccepted] = useState(false);
  const [error, setError] = useState<string>();
  const [isPending, setIsPending] = useState(false);
  const errorRef = useRef<HTMLParagraphElement>(null);
  const submitLockRef = useRef(false);
  const attemptRef = useRef<{ fingerprint: string; key: string } | undefined>(
    undefined,
  );

  useEffect(() => {
    const abortController = new AbortController();
    let isActive = true;
    client
      .getSession({ signal: abortController.signal })
      .then(() => {
        if (isActive) setSessionState("authenticated");
      })
      .catch(() => {
        if (isActive) setSessionState("anonymous");
      });
    return () => {
      isActive = false;
      abortController.abort();
    };
  }, [client]);

  function focusError(message: string) {
    setError(message);
    window.setTimeout(() => errorRef.current?.focus(), 0);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitLockRef.current) return;

    const normalizedName = name.normalize("NFC").trim();
    if (!normalizedName || !privacyAccepted || !conceptBoundaryAccepted) {
      focusError(copy.validationSummary);
      return;
    }

    const body = {
      name: normalizedName,
      readiness,
      consent: {
        privacyAccepted: true,
        conceptBoundaryAccepted: true,
        policyVersion: PRIVACY_POLICY_VERSION,
      },
    } as const;
    const fingerprint = JSON.stringify(body);
    if (attemptRef.current?.fingerprint !== fingerprint) {
      attemptRef.current = {
        fingerprint,
        key: globalThis.crypto.randomUUID(),
      };
    }

    submitLockRef.current = true;
    setIsPending(true);
    setError(undefined);
    try {
      const project = await client.createProject(body, {
        idempotencyKey: attemptRef.current.key,
      });
      onCreated(project.project.id);
    } catch (value: unknown) {
      focusError(
        value instanceof ApiRequestError && value.status === 401
          ? copy.sessionExpired
          : copy.genericError,
      );
    } finally {
      submitLockRef.current = false;
      setIsPending(false);
    }
  }

  if (sessionState !== "authenticated") {
    return (
      <Link className={styles.primaryAction} href="/register">
        {copy.register}
      </Link>
    );
  }

  return (
    <section
      className={styles.projectCreatePanel}
      aria-labelledby="project-create-title"
    >
      <h2 id="project-create-title">{copy.title}</h2>
      <p>{copy.body}</p>
      <form
        aria-label={copy.formLabel}
        className={styles.projectCreateForm}
        onSubmit={handleSubmit}
        noValidate
      >
        {error ? (
          <p
            className={styles.formSummary}
            ref={errorRef}
            role="alert"
            tabIndex={-1}
          >
            {error}
          </p>
        ) : null}
        <div className={styles.projectField}>
          <label htmlFor="project-name">{copy.nameLabel}</label>
          <input
            id="project-name"
            name="name"
            autoComplete="off"
            disabled={isPending}
            maxLength={120}
            required
            value={name}
            onChange={(event) => {
              setName(event.currentTarget.value);
              setError(undefined);
            }}
          />
          <small>{copy.nameHint}</small>
        </div>
        <label className={styles.consentOption}>
          <input
            checked={privacyAccepted}
            disabled={isPending}
            name="privacyAccepted"
            required
            type="checkbox"
            onChange={(event) => {
              setPrivacyAccepted(event.currentTarget.checked);
              setError(undefined);
            }}
          />
          <span>{copy.privacyConsent}</span>
        </label>
        <label className={styles.consentOption}>
          <input
            checked={conceptBoundaryAccepted}
            disabled={isPending}
            name="conceptBoundaryAccepted"
            required
            type="checkbox"
            onChange={(event) => {
              setConceptBoundaryAccepted(event.currentTarget.checked);
              setError(undefined);
            }}
          />
          <span>{copy.conceptConsent}</span>
        </label>
        <button className={styles.primaryAction} disabled={isPending} type="submit">
          {isPending ? copy.submitting : copy.submit}
        </button>
      </form>
    </section>
  );
}

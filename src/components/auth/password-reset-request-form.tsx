"use client";

import Link from "next/link";
import { FormEvent, useRef, useState } from "react";
import { ApiRequestError, createApiClient } from "@/api/client/api-client";
import { browserApiClient } from "@/api/client/browser-api-client";
import { getAuthCopy } from "@/i18n/auth-copy";
import { useLocalePreference } from "@/lib/locale-preference";
import styles from "./registration.module.css";
import { validateRegistrationField } from "./registration-validation";

type ResetRequestClient = Pick<
  ReturnType<typeof createApiClient>,
  "requestPasswordReset"
>;

export function PasswordResetRequestForm({
  client = browserApiClient,
}: { client?: ResetRequestClient }) {
  const copy = getAuthCopy(useLocalePreference("vi"));
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string>();
  const [error, setError] = useState<string>();
  const [pending, setPending] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(undefined);
    setError(undefined);
    const normalizedEmail = email.trim();
    const emailError = validateRegistrationField("email", normalizedEmail);
    if (emailError) {
      setError(emailError === "required" ? copy.loginEmailRequired : copy.loginEmailInvalid);
      emailRef.current?.focus();
      return;
    }
    setPending(true);
    try {
      await client.requestPasswordReset({ email: normalizedEmail });
      setMessage(copy.passwordResetRequestSuccess);
    } catch (value: unknown) {
      setError(
        value instanceof ApiRequestError && value.status === 429
          ? copy.passwordResetRateLimited
          : copy.genericError,
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate>
      <div className={styles.field}>
        <label htmlFor="reset-request-email">{copy.emailLabel}</label>
        <input
          id="reset-request-email"
          ref={emailRef}
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </div>
      {message ? <p className={styles.success} role="status">{message}</p> : null}
      {error ? <p className={styles.alert} role="alert">{error}</p> : null}
      <button type="submit" disabled={pending}>
        {pending ? copy.submitting : copy.passwordResetRequestSubmit}
      </button>
      <Link className={styles.loginLink} href="/login">{copy.login}</Link>
    </form>
  );
}

"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { ApiRequestError, createApiClient } from "@/api/client/api-client";
import { browserApiClient } from "@/api/client/browser-api-client";
import { getAuthCopy } from "@/i18n/auth-copy";
import { useLocalePreference } from "@/lib/locale-preference";
import styles from "./registration.module.css";

type ResetClient = Pick<ReturnType<typeof createApiClient>, "resetPassword">;

export function PasswordResetForm({ client = browserApiClient }: { client?: ResetClient }) {
  const copy = getAuthCopy(useLocalePreference("vi"));
  const [token] = useState<string | undefined>(() =>
    typeof window !== "undefined" && window.location.hash.startsWith("#token=")
      ? window.location.hash.slice("#token=".length)
      : undefined,
  );
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string>();
  const [success, setSuccess] = useState(false);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    window.history.replaceState(null, document.title, window.location.pathname);
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(undefined);
    if (!token) {
      setError(copy.resetPasswordInvalid);
      return;
    }
    if (!password) {
      setError(copy.passwordRequired);
      return;
    }
    if (password.length < 12) {
      setError(copy.passwordInvalid);
      return;
    }
    if (password.length > 128) {
      setError(copy.passwordTooLong);
      return;
    }
    setPending(true);
    try {
      await client.resetPassword({ token, newPassword: password });
      setSuccess(true);
    } catch (value: unknown) {
      setError(
        value instanceof ApiRequestError && value.status === 429
          ? copy.passwordResetRateLimited
          : copy.resetPasswordInvalid,
      );
    } finally {
      setPassword("");
      setPending(false);
    }
  }

  return success ? (
    <div className={styles.success} role="status">
      <span aria-hidden="true">01</span>
      <h2>{copy.resetPasswordSuccess}</h2>
      <Link href="/login">{copy.login}</Link>
    </div>
  ) : (
    <form onSubmit={submit} noValidate>
      <div className={styles.field}>
        <label htmlFor="reset-password">{copy.newPasswordLabel}</label>
        <input
          id="reset-password"
          type="password"
          autoComplete="new-password"
          minLength={12}
          maxLength={128}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <small>{copy.newPasswordHint}</small>
      </div>
      {error ? <p className={styles.alert} role="alert">{error}</p> : null}
      <button type="submit" disabled={pending || !token}>
        {pending ? copy.resetPasswordSubmitting : copy.resetPasswordSubmit}
      </button>
    </form>
  );
}

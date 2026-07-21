"use client";

import Link from "next/link";
import { FormEvent, useRef, useState } from "react";
import { ApiRequestError, createApiClient } from "@/api/client/api-client";
import { browserApiClient } from "@/api/client/browser-api-client";
import { getAuthCopy } from "@/i18n/auth-copy";
import { useLocalePreference } from "@/lib/locale-preference";
import styles from "./registration.module.css";
import { validateRegistrationField } from "./registration-validation";

type LoginClient = Pick<ReturnType<typeof createApiClient>, "createSession">;

export function LoginForm({
  client = browserApiClient,
  onAuthenticated = () => window.location.assign("/console"),
}: {
  client?: LoginClient;
  onAuthenticated?: () => void;
}) {
  const copy = getAuthCopy(useLocalePreference("vi"));
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState<string>();
  const [passwordError, setPasswordError] = useState<string>();
  const [error, setError] = useState<string>();
  const [pending, setPending] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(undefined);
    setEmailError(undefined);
    setPasswordError(undefined);
    const normalizedEmail = email.trim();
    const invalidEmail = validateRegistrationField("email", normalizedEmail);
    if (invalidEmail) {
      setEmailError(
        invalidEmail === "required"
          ? copy.loginEmailRequired
          : copy.loginEmailInvalid,
      );
      emailRef.current?.focus();
      return;
    }
    if (!password) {
      setPasswordError(copy.loginPasswordRequired);
      passwordRef.current?.focus();
      return;
    }
    setPending(true);
    try {
      await client.createSession({ email: normalizedEmail, password });
      onAuthenticated();
    } catch (value: unknown) {
      if (value instanceof ApiRequestError && value.status === 429) {
        setError(copy.loginRateLimited);
      } else {
        setError(copy.loginInvalidCredentials);
      }
    } finally {
      setPassword("");
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate>
      <div className={styles.field}>
        <label htmlFor="login-email">{copy.emailLabel}</label>
        <input
          id="login-email"
          ref={emailRef}
          name="email"
          type="email"
          autoComplete="email"
          maxLength={254}
          required
          value={email}
          aria-invalid={emailError ? true : undefined}
          aria-describedby={`login-email-hint${emailError ? " login-email-error" : ""}`}
          onChange={(event) => {
            setEmail(event.target.value);
            if (emailError) setEmailError(undefined);
          }}
        />
        <small id="login-email-hint">{copy.emailHint}</small>
        {emailError ? (
          <p id="login-email-error" className={styles.fieldError}>
            {emailError}
          </p>
        ) : null}
      </div>
      <div className={styles.field}>
        <label htmlFor="login-password">{copy.passwordLabel}</label>
        <input
          id="login-password"
          ref={passwordRef}
          name="password"
          type="password"
          autoComplete="current-password"
          maxLength={128}
          required
          value={password}
          aria-invalid={passwordError ? true : undefined}
          aria-describedby={`login-password-hint${
            passwordError ? " login-password-error" : ""
          }`}
          onChange={(event) => {
            setPassword(event.target.value);
            if (passwordError) setPasswordError(undefined);
          }}
        />
        <small id="login-password-hint">{copy.passwordHint}</small>
        {passwordError ? (
          <p id="login-password-error" className={styles.fieldError}>
            {passwordError}
          </p>
        ) : null}
      </div>
      {error ? <p className={styles.alert} role="alert">{error}</p> : null}
      <button type="submit" disabled={pending}>
        {pending ? copy.loginSubmitting : copy.loginSubmit}
      </button>
      <Link className={styles.loginLink} href="/reset-password">
        {copy.forgotPassword}
      </Link>
    </form>
  );
}

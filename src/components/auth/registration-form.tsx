'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { ApiRequestError, createApiClient } from '@/api/client/api-client';
import { browserApiClient } from '@/api/client/browser-api-client';
import { viAuthCopy } from '@/i18n/locales/vi/auth';
import styles from './registration.module.css';

type RegistrationClient = Pick<
  ReturnType<typeof createApiClient>,
  'createRegistration'
>;

type FieldErrors = Readonly<{ email?: boolean; password?: boolean }>;

export function RegistrationForm({
  client = browserApiClient,
}: {
  client?: RegistrationClient;
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [errorMessage, setErrorMessage] = useState<string>();
  const [isPending, setIsPending] = useState(false);
  const [isAccepted, setIsAccepted] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFieldErrors({});
    setErrorMessage(undefined);
    setIsPending(true);

    try {
      const result = await client.createRegistration({ email, password });
      if (result.status === 'VERIFICATION_REQUIRED') setIsAccepted(true);
    } catch (error) {
      if (error instanceof ApiRequestError) {
        if (error.status === 422 && error.details?.fieldErrors) {
          const email = error.details.fieldErrors.some(
            ({ field }) => field === 'email',
          );
          const password = error.details.fieldErrors.some(
            ({ field }) => field === 'password',
          );
          if (email || password) {
            setFieldErrors({ email, password });
          } else {
            setErrorMessage(viAuthCopy.genericError);
          }
        } else if (
          error.status === 429 &&
          error.code === 'AUTH_RATE_LIMITED'
        ) {
          const seconds = error.details?.retryAfterSeconds ?? 60;
          setErrorMessage(
            viAuthCopy.rateLimited(Math.max(1, Math.ceil(seconds / 60))),
          );
        } else {
          setErrorMessage(viAuthCopy.genericError);
        }
      } else {
        setErrorMessage(viAuthCopy.genericError);
      }
    } finally {
      setPassword('');
      setIsPending(false);
    }
  }

  return (
    <main className={styles.shell}>
      <section className={styles.context} aria-labelledby="registration-title">
        <p className={styles.eyebrow}>{viAuthCopy.eyebrow}</p>
        <h1 id="registration-title">{viAuthCopy.title}</h1>
        <p>{viAuthCopy.introduction}</p>
        <Link href="/get-started">{viAuthCopy.back}</Link>
      </section>

      <section className={styles.formPanel} aria-label={viAuthCopy.formLabel}>
        {isAccepted ? (
          <div
            className={styles.success}
            role="status"
            aria-label={viAuthCopy.successLabel}
          >
            <span aria-hidden="true">01</span>
            <h2>{viAuthCopy.successTitle}</h2>
            <p>{viAuthCopy.successBody}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            <div className={styles.field}>
              <label htmlFor="registration-email">{viAuthCopy.emailLabel}</label>
              <input
                id="registration-email"
                name="email"
                type="email"
                autoComplete="email"
                maxLength={254}
                required
                value={email}
                aria-invalid={fieldErrors.email || undefined}
                aria-describedby={`registration-email-hint${
                  fieldErrors.email ? ' registration-email-error' : ''
                }`}
                onChange={(event) => setEmail(event.target.value)}
              />
              <small id="registration-email-hint">{viAuthCopy.emailHint}</small>
              {fieldErrors.email ? (
                <p id="registration-email-error" className={styles.fieldError}>
                  {viAuthCopy.emailInvalid}
                </p>
              ) : null}
            </div>

            <div className={styles.field}>
              <label htmlFor="registration-password">
                {viAuthCopy.passwordLabel}
              </label>
              <input
                id="registration-password"
                name="password"
                type="password"
                autoComplete="new-password"
                minLength={12}
                maxLength={128}
                required
                value={password}
                aria-invalid={fieldErrors.password || undefined}
                aria-describedby={`registration-password-hint${
                  fieldErrors.password ? ' registration-password-error' : ''
                }`}
                onChange={(event) => setPassword(event.target.value)}
              />
              <small id="registration-password-hint">
                {viAuthCopy.passwordHint}
              </small>
              {fieldErrors.password ? (
                <p id="registration-password-error" className={styles.fieldError}>
                  {viAuthCopy.passwordInvalid}
                </p>
              ) : null}
            </div>

            {errorMessage ? (
              <p role="alert" className={styles.alert}>
                {errorMessage}
              </p>
            ) : null}

            <button type="submit" disabled={isPending}>
              {isPending ? viAuthCopy.submitting : viAuthCopy.submit}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}

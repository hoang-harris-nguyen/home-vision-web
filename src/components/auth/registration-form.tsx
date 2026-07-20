'use client';

import Link from 'next/link';
import { FormEvent, useRef, useState } from 'react';
import { ApiRequestError, createApiClient } from '@/api/client/api-client';
import { browserApiClient } from '@/api/client/browser-api-client';
import { getAuthCopy, type AuthCopy } from '@/i18n/auth-copy';
import { enProvincialUnitLabels } from '@/i18n/locales/en/auth';
import { viProvincialUnitLabels } from '@/i18n/locales/vi/auth';
import { useLocalePreference } from '@/lib/locale-preference';
import { VIETNAM_PROVINCIAL_UNIT_CODES } from './vietnamese-provinces';
import { SelectField } from '@/components/ui/select-field';
import { AuthPageHeader } from './auth-page-header';
type CityCode = (typeof VIETNAM_PROVINCIAL_UNIT_CODES)[number];
import styles from './registration.module.css';
import {
  validateRegistrationField,
  validateRegistrationForm,
  type RegistrationField,
  type RegistrationFieldError,
  type RegistrationFieldErrors,
} from './registration-validation';

type RegistrationClient = Pick<
  ReturnType<typeof createApiClient>,
  'createRegistration'
>;

function emailErrorMessage(error: RegistrationFieldError, copy: AuthCopy): string {
  if (error === 'required') return copy.emailRequired;
  return copy.emailInvalid;
}
function fieldMessage(field: RegistrationField, copy: AuthCopy): string {
  if (field === 'displayName') return copy.displayNameRequired;
  if (field === 'phoneNumber') return copy.phoneNumberInvalid;
  return copy.emailInvalid;
}

function passwordErrorMessage(error: RegistrationFieldError, copy: AuthCopy): string {
  if (error === 'required') return copy.passwordRequired;
  if (error === 'too-long') return copy.passwordTooLong;
  return copy.passwordInvalid;
}

export function RegistrationForm({
  client = browserApiClient,
}: {
  client?: RegistrationClient;
}) {
  const locale = useLocalePreference('vi');
  const copy = getAuthCopy(locale);
  const provincialUnitLabels =
    locale === 'en' ? enProvincialUnitLabels : viProvincialUnitLabels;
  const provincialUnitOptions = VIETNAM_PROVINCIAL_UNIT_CODES.map(
    (code, index) => [code, provincialUnitLabels[index]] as const,
  );
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [cityCode, setCityCode] = useState<CityCode | ''>('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<RegistrationFieldErrors>({});
  const [errorMessage, setErrorMessage] = useState<string>();
  const [isPending, setIsPending] = useState(false);
  const [isAccepted, setIsAccepted] = useState(false);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const displayNameInputRef = useRef<HTMLInputElement>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);
  const passwordInputRef = useRef<HTMLInputElement>(null);

  function focusFirstInvalidField(errors: RegistrationFieldErrors) {
    const focus = () => {
      if (errors.displayName) displayNameInputRef.current?.focus();
      else if (errors.email) emailInputRef.current?.focus();
      else if (errors.phoneNumber) phoneInputRef.current?.focus();
      else if (errors.password) passwordInputRef.current?.focus();
    };

    // On touch browsers, the submit button's default focus can run after the
    // submit handler. Queue the field focus so it remains the final focus.
    window.setTimeout(focus, 0);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFieldErrors({});
    setErrorMessage(undefined);

    const validationErrors = validateRegistrationForm(displayName, email, phoneNumber, cityCode, password);
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      focusFirstInvalidField(validationErrors);
      return;
    }

    setIsPending(true);

    try {
      const result = await client.createRegistration({
        displayName: displayName.normalize('NFC').trim(),
        email: email.trim(),
        ...(phoneNumber.trim() ? { phoneNumber: phoneNumber.trim() } : {}),
        ...(cityCode ? { cityCode } : {}),
        password,
      });
      if (result.status === 'VERIFICATION_REQUIRED') setIsAccepted(true);
    } catch (error) {
      if (error instanceof ApiRequestError) {
        if (error.status === 422 && error.details?.fieldErrors) {
          const displayNameError = error.details.fieldErrors.find(({ field }) => field === 'displayName');
          const phoneError = error.details.fieldErrors.find(({ field }) => field === 'phoneNumber');
          const cityError = error.details.fieldErrors.find(({ field }) => field === 'cityCode');
          const emailError = error.details.fieldErrors.find(
            ({ field }) => field === 'email',
          );
          const passwordError = error.details.fieldErrors.find(
            ({ field }) => field === 'password',
          );
          if (emailError || passwordError) {
            const mappedFieldErrors: RegistrationFieldErrors = {
              displayName: displayNameError ? 'invalid' : undefined,
              email: emailError
                ? 'invalid'
                : undefined,
              password: passwordError
                ? passwordError.reasonCode === 'MAX_LENGTH'
                  ? 'too-long'
                  : 'invalid'
                : undefined,
              phoneNumber: phoneError ? 'invalid' : undefined,
              cityCode: cityError ? 'invalid' : undefined,
            };
            setFieldErrors(mappedFieldErrors);
            focusFirstInvalidField(mappedFieldErrors);
          } else {
            setErrorMessage(copy.genericError);
          }
        } else if (
          error.status === 429 &&
          error.code === 'AUTH_RATE_LIMITED'
        ) {
          const seconds = error.details?.retryAfterSeconds ?? 60;
          setErrorMessage(
            copy.rateLimited(Math.max(1, Math.ceil(seconds / 60))),
          );
        } else {
          setErrorMessage(copy.genericError);
        }
      } else {
        setErrorMessage(copy.genericError);
      }
    } finally {
      setPassword('');
      setIsPending(false);
    }
  }

  function validateField(field: RegistrationField, value: string) {
    const error = validateRegistrationField(field, value);
    setFieldErrors((previous) => ({ ...previous, [field]: error }));
  }

  function updateField(
    field: RegistrationField,
    value: string,
    setValue: (nextValue: string) => void,
  ) {
    setValue(value);
    if (fieldErrors[field]) validateField(field, value);
  }

  return (
    <div>
      <AuthPageHeader />
      <main className={styles.shell}>
      <section className={styles.context} aria-labelledby="registration-title">
        <p className={styles.eyebrow}>{copy.eyebrow}</p>
        <h1 id="registration-title">{copy.title}</h1>
        <p>{copy.introduction}</p>
        <Link href="/get-started">{copy.back}</Link>
      </section>

      <section className={styles.formPanel} aria-label={copy.formLabel}>
        {isAccepted ? (
          <div
            className={styles.success}
            role="status"
            aria-label={copy.successLabel}
          >
            <span aria-hidden="true">01</span>
            <h2>{copy.successTitle}</h2>
            <p>{copy.successBody}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            <div className={styles.field}>
              <label htmlFor="registration-display-name">{copy.displayNameLabel}</label>
              <input id="registration-display-name" ref={displayNameInputRef} name="displayName" autoComplete="name" maxLength={100} required value={displayName} aria-invalid={fieldErrors.displayName ? true : undefined} onChange={(e) => updateField('displayName', e.target.value, setDisplayName)} onBlur={() => validateField('displayName', displayName)} />
              <small>{copy.displayNameHint}</small>
              {fieldErrors.displayName ? <p className={styles.fieldError}>{fieldMessage('displayName', copy)}</p> : null}
            </div>
            <div className={styles.field}>
                <label htmlFor="registration-email">{copy.emailLabel}</label>
              <input
                id="registration-email"
                ref={emailInputRef}
                name="email"
                type="email"
                autoComplete="email"
                maxLength={254}
                required
                value={email}
                aria-invalid={fieldErrors.email ? true : undefined}
                aria-describedby={`registration-email-hint${
                  fieldErrors.email ? ' registration-email-error' : ''
                }`}
                onChange={(event) =>
                  updateField('email', event.target.value, setEmail)
                }
                onBlur={() => validateField('email', email)}
              />
              <small id="registration-email-hint">{copy.emailHint}</small>
              {fieldErrors.email ? (
                <p id="registration-email-error" className={styles.fieldError}>
                  {emailErrorMessage(fieldErrors.email, copy)}
                </p>
              ) : null}
            </div>

            <div className={styles.field}>
              <label htmlFor="registration-phone">{copy.phoneNumberLabel}</label>
              <input id="registration-phone" ref={phoneInputRef} name="phoneNumber" type="tel" autoComplete="tel" maxLength={20} value={phoneNumber} aria-invalid={fieldErrors.phoneNumber ? true : undefined} onChange={(e) => updateField('phoneNumber', e.target.value, setPhoneNumber)} onBlur={() => validateField('phoneNumber', phoneNumber)} />
              {fieldErrors.phoneNumber ? <p className={styles.fieldError}>{fieldMessage('phoneNumber', copy)}</p> : null}
            </div>

            <div className={styles.field}>
              <SelectField id="registration-city" label={copy.cityLabel} placeholder={copy.cityPlaceholder} value={cityCode} options={provincialUnitOptions} invalid={Boolean(fieldErrors.cityCode)} onChange={(value) => { setCityCode(value as CityCode); validateField('cityCode', value); }} />
              {fieldErrors.cityCode ? <p className={styles.fieldError}>{fieldMessage('cityCode', copy)}</p> : null}
            </div>

            <div className={styles.field}>
              <label htmlFor="registration-password">
                {copy.passwordLabel}
              </label>
              <input
                id="registration-password"
                ref={passwordInputRef}
                name="password"
                type="password"
                autoComplete="new-password"
                minLength={12}
                maxLength={128}
                required
                value={password}
                aria-invalid={fieldErrors.password ? true : undefined}
                aria-describedby={`registration-password-hint${
                  fieldErrors.password ? ' registration-password-error' : ''
                }`}
                onChange={(event) =>
                  updateField('password', event.target.value, setPassword)
                }
                onBlur={() => validateField('password', password)}
              />
              <small id="registration-password-hint">
                {copy.passwordHint}
              </small>
              {fieldErrors.password ? (
                <p id="registration-password-error" className={styles.fieldError}>
                  {passwordErrorMessage(fieldErrors.password, copy)}
                </p>
              ) : null}
            </div>

            {errorMessage ? (
              <p role="alert" className={styles.alert}>
                {errorMessage}
              </p>
            ) : null}

            <button type="submit" disabled={isPending}>
              {isPending ? copy.submitting : copy.submit}
            </button>
            <Link className={styles.loginLink} href="/login">
              {copy.loginPrompt} {copy.login}
            </Link>
          </form>
        )}
      </section>
      </main>
    </div>
  );
}

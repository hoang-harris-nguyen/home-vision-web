import { VIETNAM_PROVINCIAL_UNIT_CODES } from './vietnamese-provinces';
export type RegistrationField = 'displayName' | 'email' | 'phoneNumber' | 'cityCode' | 'password';
export type RegistrationFieldError =
  | 'required'
  | 'invalid'
  | 'too-long';
export type RegistrationFieldErrors = Readonly<
  Partial<Record<RegistrationField, RegistrationFieldError>>
>;

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateRegistrationField(
  field: RegistrationField,
  value: string,
): RegistrationFieldError | undefined {
  if (field === 'email') {
    const normalizedEmail = value.trim();
    if (!normalizedEmail) return 'required';
    if (normalizedEmail.length > 254 || !emailPattern.test(normalizedEmail)) {
      return 'invalid';
    }
    return undefined;
  }
  if (field === 'displayName') {
    const normalized = value.normalize('NFC').trim();
    if (!normalized) return 'required';
    if (normalized.length > 100 || /[\r\n\u0000-\u001f]/.test(normalized)) return 'invalid';
    return undefined;
  }
  if (field === 'phoneNumber') {
    if (!value.trim()) return undefined;
    return /^\+?[0-9 ()-]{7,20}$/.test(value.trim()) ? undefined : 'invalid';
  }
  if (field === 'cityCode') {
    if (!value) return undefined;
    return VIETNAM_PROVINCIAL_UNIT_CODES.includes(
      value as (typeof VIETNAM_PROVINCIAL_UNIT_CODES)[number],
    )
      ? undefined
      : 'invalid';
  }

  if (!value) return 'required';
  if (value.length < 12) return 'invalid';
  if (value.length > 128) return 'too-long';
  return undefined;
}

export function validateRegistrationForm(
  displayNameOrEmail: string,
  emailOrPassword: string,
  phoneNumber = '',
  cityCode = '',
  password = '',
): RegistrationFieldErrors {
  // Backward-compatible helper signature for existing consumers; the form uses
  // the full five-field signature.
  if (arguments.length === 2) {
    return {
      ...(validateRegistrationField('email', displayNameOrEmail) ? { email: validateRegistrationField('email', displayNameOrEmail) } : {}),
      ...(validateRegistrationField('password', emailOrPassword) ? { password: validateRegistrationField('password', emailOrPassword) } : {}),
    };
  }
  const displayName = displayNameOrEmail;
  const email = emailOrPassword;
  const displayNameError = validateRegistrationField('displayName', displayName);
  const emailError = validateRegistrationField('email', email);
  const phoneNumberError = validateRegistrationField('phoneNumber', phoneNumber);
  const cityCodeError = validateRegistrationField('cityCode', cityCode);
  const passwordError = validateRegistrationField('password', password);

  return {
    ...(displayNameError ? { displayName: displayNameError } : {}),
    ...(emailError ? { email: emailError } : {}),
    ...(phoneNumberError ? { phoneNumber: phoneNumberError } : {}),
    ...(cityCodeError ? { cityCode: cityCodeError } : {}),
    ...(passwordError ? { password: passwordError } : {}),
  };
}

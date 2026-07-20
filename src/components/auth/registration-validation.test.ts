import { describe, expect, it } from 'vitest';
import {
  validateRegistrationField,
  validateRegistrationForm,
} from './registration-validation';

describe('registration validators', () => {
  it('validates each field independently', () => {
    expect(validateRegistrationField('email', '')).toBe('required');
    expect(validateRegistrationField('email', 'not-an-email')).toBe('invalid');
    expect(validateRegistrationField('email', 'owner@example.com')).toBeUndefined();
    expect(validateRegistrationField('password', '')).toBe('required');
    expect(validateRegistrationField('password', 'short')).toBe('invalid');
    expect(validateRegistrationField('password', 'x'.repeat(129))).toBe('too-long');
  });

  it('validates the whole form and keeps password whitespace meaningful', () => {
    expect(
      validateRegistrationForm('  owner@example.com  ', '  Valid-password-123!  '),
    ).toEqual({});
    expect(validateRegistrationForm('bad', 'short')).toEqual({
      email: 'invalid',
      password: 'invalid',
    });
  });
});

import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiRequestError } from '@/api/client/api-client';
import { RegistrationForm } from './registration-form';

function fillAndSubmit() {
  fireEvent.change(screen.getByLabelText('Họ và tên'), { target: { value: 'Nguyễn Văn A' } });
  fireEvent.change(screen.getByLabelText('Email'), {
    target: { value: 'owner@example.com' },
  });
  fireEvent.change(screen.getByLabelText('Mật khẩu'), {
    target: { value: 'Valid-password-123!' },
  });
  fireEvent.submit(screen.getByRole('button', { name: 'Tạo tài khoản' }).closest('form')!);
}

describe('RegistrationForm', () => {
  afterEach(cleanup);

  beforeEach(() => {
    sessionStorage.clear();
    sessionStorage.setItem('home-vision-readiness-v1-vi', '{"step":3}');
  });

  it('shows the generic verification state and preserves readiness progress', async () => {
    const createRegistration = vi.fn().mockResolvedValue({
      status: 'VERIFICATION_REQUIRED',
    });
    render(<RegistrationForm client={{ createRegistration }} />);

    fillAndSubmit();

    expect(
      await screen.findByRole('status', { name: 'Đăng ký đã được tiếp nhận' }),
    ).toBeTruthy();
    expect(screen.getByText(/tài khoản đang chờ xác minh/i)).toBeTruthy();
    expect(screen.queryByText(/đã gửi email/i)).toBeNull();
    expect(sessionStorage.getItem('home-vision-readiness-v1-vi')).toBe(
      '{"step":3}',
    );
    expect(screen.queryByLabelText('Mật khẩu')).toBeNull();
  });

  it('shows a link back to login', () => {
    render(<RegistrationForm client={{ createRegistration: vi.fn() }} />);

    expect(
      screen
        .getByRole('link', { name: 'Đã có tài khoản? Đăng nhập' })
        .getAttribute('href'),
    ).toBe('/login');
  });

  it('validates email and password before sending a request', async () => {
    const createRegistration = vi.fn();
    render(<RegistrationForm client={{ createRegistration }} />);

    fireEvent.change(screen.getByLabelText('Họ và tên'), { target: { value: 'Nguyễn Văn A' } });
    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'not-an-email' },
    });
    fireEvent.change(screen.getByLabelText('Họ và tên'), { target: { value: 'Nguyễn Văn A' } });
    fireEvent.change(screen.getByLabelText('Mật khẩu'), {
      target: { value: 'short' },
    });
    fireEvent.submit(screen.getByRole('button', { name: 'Tạo tài khoản' }).closest('form')!);

    expect(createRegistration).not.toHaveBeenCalled();
    expect(await screen.findByText('Email chưa đúng định dạng.')).toBeTruthy();
    expect(screen.getByText('Mật khẩu cần có ít nhất 12 ký tự.')).toBeTruthy();
    expect((screen.getByLabelText('Email') as HTMLInputElement).getAttribute('aria-invalid')).toBe('true');
    expect((screen.getByLabelText('Mật khẩu') as HTMLInputElement).getAttribute('aria-invalid')).toBe('true');
    expect(document.activeElement).toBe(screen.getByLabelText('Email'));
  });

  it('runs the field validator on blur and clears the error as the field is fixed', async () => {
    render(<RegistrationForm client={{ createRegistration: vi.fn() }} />);
    const email = screen.getByLabelText('Email');

    fireEvent.blur(email);
    expect(await screen.findByText('Vui lòng nhập email.')).toBeTruthy();

    fireEvent.change(email, { target: { value: 'owner@example.com' } });
    expect(screen.queryByText('Vui lòng nhập email.')).toBeNull();
    expect(email.getAttribute('aria-invalid')).toBeNull();
  });

  it('trims email before sending while preserving password whitespace', async () => {
    const createRegistration = vi.fn().mockResolvedValue({
      status: 'VERIFICATION_REQUIRED',
    });
    render(<RegistrationForm client={{ createRegistration }} />);

    fireEvent.change(screen.getByLabelText('Họ và tên'), { target: { value: 'Nguyễn Văn A' } });
    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: '  owner@example.com  ' },
    });
    fireEvent.change(screen.getByLabelText('Mật khẩu'), {
      target: { value: '  Valid-password-123!  ' },
    });
    fireEvent.submit(screen.getByRole('button', { name: 'Tạo tài khoản' }).closest('form')!);

    await screen.findByRole('status', { name: 'Đăng ký đã được tiếp nhận' });
    expect(createRegistration).toHaveBeenCalledWith({
      displayName: 'Nguyễn Văn A',
      email: 'owner@example.com',
      password: '  Valid-password-123!  ',
    });
  });

  it('maps generated 422 field errors without echoing server prose', async () => {
    const createRegistration = vi.fn().mockRejectedValue(
      new ApiRequestError(422, 'Unsafe server prose', {
        code: 'VALIDATION_ERROR',
        requestId: 'request-1',
        details: {
          fieldErrors: [
            { field: 'email', reasonCode: 'IS_EMAIL' },
            { field: 'password', reasonCode: 'MIN_LENGTH' },
          ],
        },
      }),
    );
    render(<RegistrationForm client={{ createRegistration }} />);

    fillAndSubmit();

    await waitFor(() =>
      expect(screen.getByLabelText('Email').getAttribute('aria-invalid')).toBe(
        'true',
      ),
    );
    expect(screen.getByText('Email chưa đúng định dạng.')).toBeTruthy();
    expect(screen.getByText('Mật khẩu cần có ít nhất 12 ký tự.')).toBeTruthy();
    expect(screen.queryByText('Unsafe server prose')).toBeNull();
    expect((screen.getByLabelText('Mật khẩu') as HTMLInputElement).value).toBe('');
  });

  it('shows a safe error when a 422 has no recognized field errors', async () => {
    const createRegistration = vi.fn().mockRejectedValue(
      new ApiRequestError(422, 'Unsafe server prose', {
        code: 'VALIDATION_ERROR',
        requestId: 'request-1',
        details: { fieldErrors: [] },
      }),
    );
    render(<RegistrationForm client={{ createRegistration }} />);

    fillAndSubmit();

    expect((await screen.findByRole('alert')).textContent).toBe(
      'Chưa thể tạo tài khoản lúc này. Vui lòng thử lại.',
    );
    expect(screen.queryByText('Unsafe server prose')).toBeNull();
  });

  it('does not expose account existence when the API returns a conflict', async () => {
    const createRegistration = vi.fn().mockRejectedValue(
      new ApiRequestError(409, 'Email already exists', {
        code: 'IDEMPOTENCY_CONFLICT',
        requestId: 'request-1',
      }),
    );
    render(<RegistrationForm client={{ createRegistration }} />);

    fillAndSubmit();

    expect((await screen.findByRole('alert')).textContent).toBe(
      'Chưa thể tạo tài khoản lúc này. Vui lòng thử lại.',
    );
    expect(screen.queryByText('Email này đã được đăng ký.')).toBeNull();
    expect(screen.queryByText('Email already exists')).toBeNull();
  });

  it('renders a bounded retry message for generated 429 details', async () => {
    const createRegistration = vi.fn().mockRejectedValue(
      new ApiRequestError(429, 'Safe API message', {
        code: 'AUTH_RATE_LIMITED',
        requestId: 'request-1',
        details: { retryAfterSeconds: 900 },
      }),
    );
    render(<RegistrationForm client={{ createRegistration }} />);

    fillAndSubmit();

    expect((await screen.findByRole('alert')).textContent).toBe(
      'Bạn đã thử quá nhiều lần. Vui lòng thử lại sau 15 phút.',
    );
  });

  it('uses a safe retry message for unexpected failures', async () => {
    const createRegistration = vi.fn().mockRejectedValue(new Error('vendor secret'));
    render(<RegistrationForm client={{ createRegistration }} />);

    fillAndSubmit();

    expect((await screen.findByRole('alert')).textContent).toBe(
      'Chưa thể tạo tài khoản lúc này. Vui lòng thử lại.',
    );
    expect(screen.queryByText('vendor secret')).toBeNull();
  });
});

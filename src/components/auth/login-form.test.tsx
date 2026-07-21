import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { LoginForm } from './login-form';

describe('LoginForm console handoff', () => {
  it('opens the console after a returning account signs in', async () => {
    const client = {
      createSession: vi.fn().mockResolvedValue({
        account: {
          id: '00000000-0000-4000-8000-000000000001',
          email: 'owner@example.com',
          displayName: 'Owner',
          status: 'ACTIVE',
        },
        expiresAt: '2026-07-24T00:00:00.000Z',
        csrfToken: 'csrf-login',
      }),
    };
    const onAuthenticated = vi.fn();
    render(<LoginForm client={client} onAuthenticated={onAuthenticated} />);

    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'owner@example.com' },
    });
    fireEvent.change(screen.getByLabelText('Mật khẩu'), {
      target: { value: 'Valid-password-123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Đăng nhập' }));

    await waitFor(() => expect(onAuthenticated).toHaveBeenCalledOnce());
    expect(client.createSession).toHaveBeenCalledWith(
      { email: 'owner@example.com', password: 'Valid-password-123!' },
    );
  });
});

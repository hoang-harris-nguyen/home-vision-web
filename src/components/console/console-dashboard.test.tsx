import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiRequestError } from '@/api/client/api-client';
import { ConsoleDashboard } from './console-dashboard';

const session = {
  account: {
    id: '00000000-0000-4000-8000-000000000001',
    email: 'an@example.com',
    displayName: 'An',
    status: 'ACTIVE' as const,
  },
  expiresAt: '2026-07-24T00:00:00.000Z',
  csrfToken: 'csrf-console',
};

function project(id: string, name: string) {
  return {
    id,
    name,
    homeType: 'townhouse' as const,
    stage: 'HOME_DNA_DRAFT' as const,
    optimisticVersion: 0,
    createdAt: '2026-07-20T10:00:00.000Z',
    updatedAt: '2026-07-21T10:00:00.000Z',
  };
}

function clientWithPages(...pages: Array<{
  items: ReturnType<typeof project>[];
  pageInfo: { itemCount: number; hasNextPage: boolean; nextCursor: string | null };
}>) {
  return {
    getSession: vi.fn().mockResolvedValue(session),
    listProjects: vi.fn().mockImplementation(() => Promise.resolve(pages.shift())),
    endSession: vi.fn().mockResolvedValue({ ended: true }),
  };
}

describe('ConsoleDashboard', () => {
  afterEach(cleanup);

  it('shows real projects and truthful non-transactional membership options', async () => {
    const client = clientWithPages({
      items: [project('00000000-0000-4000-8000-000000000010', 'Nhà của An')],
      pageInfo: { itemCount: 1, hasNextPage: false, nextCursor: null },
    });

    render(<ConsoleDashboard client={client} />);

    expect(await screen.findByRole('heading', { name: 'Xin chào, An' })).toBeTruthy();
    expect(screen.getByRole('img', { name: 'Home Vision' }).getAttribute('src')).toContain(
      '/brand/home-vision-logo-horizontal.svg',
    );
    expect(screen.getByRole('link', { name: 'Tổng quan' }).getAttribute('href')).toBe('/');
    expect(screen.getByRole('link', { name: 'Dự án' }).getAttribute('href')).toBe('/#projects');
    expect(screen.getByText('Nhà của An')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Tiếp tục Nhà của An' }).getAttribute('href')).toBe(
      '/projects/00000000-0000-4000-8000-000000000010',
    );
    expect(screen.getByText('Free Explorer')).toBeTruthy();
    expect(screen.getByText('Clarity')).toBeTruthy();
    expect(
      (screen.getByRole('button', { name: 'Sắp mở' }) as HTMLButtonElement).disabled,
    ).toBe(true);
    expect(screen.getByText('Không phát sinh thanh toán ở bước này.')).toBeTruthy();
  });

  it('shows a useful empty state with a qualified-project entry path', async () => {
    const client = clientWithPages({
      items: [],
      pageInfo: { itemCount: 0, hasNextPage: false, nextCursor: null },
    });

    render(<ConsoleDashboard client={client} />);

    expect(await screen.findByText('Chưa có dự án nào')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Bắt đầu dự án đầu tiên' }).getAttribute('href')).toBe(
      '/get-started',
    );
  });

  it('renders the supplied landing fallback when the homepage session is unavailable', async () => {
    const client = {
      getSession: vi.fn().mockRejectedValue(
        new ApiRequestError(401, 'Authentication required', {
          code: 'AUTHENTICATION_REQUIRED',
          requestId: 'console-request',
        }),
      ),
      listProjects: vi.fn(),
      endSession: vi.fn(),
    };

    render(
      <ConsoleDashboard
        client={client}
        anonymousFallback={<h1>Landing Home Vision</h1>}
      />,
    );

    expect(await screen.findByRole('heading', { name: 'Landing Home Vision' })).toBeTruthy();
    expect(client.listProjects).not.toHaveBeenCalled();
  });

  it('lets guests view the console but sends authorized actions to login', async () => {
    const client = {
      getSession: vi.fn().mockRejectedValue(
        new ApiRequestError(401, 'Authentication required', {
          code: 'AUTHENTICATION_REQUIRED',
          requestId: 'guest-console-request',
        }),
      ),
      listProjects: vi.fn(),
      endSession: vi.fn(),
    };

    render(<ConsoleDashboard client={client} allowGuest />);

    expect(await screen.findByRole('heading', { name: 'Console dự án' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Tạo dự án mới' }).getAttribute('href')).toBe('/login');
    expect(
      screen.getByRole('link', { name: 'Bắt đầu dự án đầu tiên' }).getAttribute('href'),
    ).toBe('/login');
    expect(screen.getByRole('link', { name: 'Đăng nhập' }).getAttribute('href')).toBe('/login');
    expect(client.listProjects).not.toHaveBeenCalled();
  });

  it('appends the next cursor page without replacing existing projects', async () => {
    const client = clientWithPages(
      {
        items: [project('00000000-0000-4000-8000-000000000012', 'Nhà mới')],
        pageInfo: { itemCount: 1, hasNextPage: true, nextCursor: 'next-cursor' },
      },
      {
        items: [project('00000000-0000-4000-8000-000000000011', 'Nhà cũ')],
        pageInfo: { itemCount: 1, hasNextPage: false, nextCursor: null },
      },
    );
    render(<ConsoleDashboard client={client} />);
    const more = await screen.findByRole('button', { name: 'Xem thêm dự án' });

    fireEvent.click(more);

    expect(await screen.findByText('Nhà cũ')).toBeTruthy();
    expect(screen.getByText('Nhà mới')).toBeTruthy();
    expect(client.listProjects).toHaveBeenLastCalledWith(
      { limit: 20, cursor: 'next-cursor' },
      expect.any(Object),
    );
  });

  it('keeps the console available and offers retry when logout fails', async () => {
    const client = clientWithPages({
      items: [],
      pageInfo: { itemCount: 0, hasNextPage: false, nextCursor: null },
    });
    client.endSession.mockRejectedValue(new TypeError('Network unavailable'));
    const onSignedOut = vi.fn();
    render(<ConsoleDashboard client={client} onSignedOut={onSignedOut} />);
    const logout = await screen.findByRole('button', { name: 'Đăng xuất' });

    fireEvent.click(logout);

    expect(
      await screen.findByRole('alert', { name: 'Chưa thể đăng xuất' }),
    ).toBeTruthy();
    expect(onSignedOut).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Thử đăng xuất lại' })).toBeTruthy();
  });
});

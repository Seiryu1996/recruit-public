import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('../app/globals.css', () => ({}), { virtual: true });

describe('Root layout', () => {
  it('exposes metadata and wraps children', async () => {
    const layoutModule = await import('../app/layout');
    const RootLayout = layoutModule.default;

    expect(layoutModule.metadata.title).toBe('モーゲンテック採用情報 | MorgenTech Careers');

    const { container } = render(<RootLayout>コンテンツ</RootLayout>);

    const html = container.querySelector('html');
    expect(html?.getAttribute('lang')).toBe('ja');
    expect(screen.getByText('コンテンツ')).toBeInTheDocument();
    expect(container.querySelector('meta[name="theme-color"]')?.getAttribute('content')).toBe('#FFD700');
  });
});

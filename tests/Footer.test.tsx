import { render, screen } from '@testing-library/react';
import Footer from '../app/components/Footer';
import type { SnsLink } from '../lib/admin-api';

const baseLink = (overrides: Partial<SnsLink>): SnsLink => ({
  id: 1,
  name: 'Link',
  url: 'https://example.com',
  platform: 'WEBSITE',
  category: 'FOOTER',
  isActive: true,
  sortOrder: 1,
  icon: 'website',
  description: 'desc',
  ...overrides,
});

describe('Footer component', () => {
  it('renders defaults when no links are provided', () => {
    render(<Footer companyName="テック社" />);

    expect(screen.getByText('テック社')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Instagram/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /X \(Twitter\)/ })).toBeInTheDocument();
    expect(screen.queryByText('お問い合わせ')).not.toBeInTheDocument();
  });

  it('shows provided website and contact links', () => {
    const snsLinks: SnsLink[] = [
      baseLink({ id: 1, name: '公式サイト', platform: 'website', category: 'WEBSITE', url: 'https://corp.example.com' }),
      baseLink({ id: 2, name: 'ヨッシーラボ', platform: 'lab', category: 'WEBSITE', url: 'https://lab.example.com' }),
      baseLink({ id: 3, name: 'X', platform: 'twitter', category: 'FOOTER', icon: 'twitter', url: 'https://x.example.com' }),
      baseLink({ id: 4, name: 'お問い合わせフォーム', platform: 'line', category: 'CONTACT', url: 'https://contact.example.com' }),
    ];

    render(<Footer companyName="モーゲンテック" snsLinks={snsLinks} siteUrl="https://corp.example.com" />);

    expect(screen.getByText('お問い合わせ')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /ヨッシーラボ/ })).toHaveAttribute('href', 'https://lab.example.com');
    expect(screen.getByRole('link', { name: /^X$/ })).toHaveAttribute('href', 'https://x.example.com');
    expect(screen.getByRole('link', { name: /お問い合わせフォーム/ })).toHaveAttribute('href', 'https://contact.example.com');
  });

  it('uses platform name when link label is missing', () => {
    const snsLinks: SnsLink[] = [
      baseLink({ id: 6, name: '', platform: 'GITHUB', category: 'FOOTER', icon: 'github', url: 'https://github.com/example' }),
    ];

    render(<Footer companyName="モーゲンテック" snsLinks={snsLinks} />);

    expect(screen.getByRole('link', { name: 'GITHUB' })).toBeInTheDocument();
  });

  it('falls back to generic icon for unknown platforms', () => {
    const snsLinks: SnsLink[] = [
      baseLink({ id: 5, name: 'Custom', platform: 'Unknown', category: 'FOOTER', icon: 'mystery', url: 'https://custom.example.com' }),
    ];

    render(<Footer companyName="カスタム" snsLinks={snsLinks} />);

    expect(screen.getByLabelText('Custom').textContent).toBe('🔗');
  });
});

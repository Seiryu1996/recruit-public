import { render, screen } from '@testing-library/react';
import Logo from '../app/components/Logo';

describe('Logo component', () => {
  it('renders company name text when showText is true', () => {
    render(<Logo companyName="テストカンパニー" logoUrl="/test.png" />);

    expect(screen.getByText('テストカンパニー')).toBeInTheDocument();
    const image = screen.getByRole('img', { name: 'テストカンパニー' });
    expect(image).toHaveAttribute('src', '/test.png');
  });

  it('hides text when showText is false', () => {
    render(<Logo companyName="非表示" showText={false} />);

    expect(screen.queryByText('非表示')).not.toBeInTheDocument();
    const image = screen.getByRole('img', { name: '非表示' });
    expect(image).toBeInTheDocument();
  });

  it('falls back to default logo when logoUrl is missing', () => {
    render(<Logo />);

    const image = screen.getByRole('img', { name: 'モーゲンテック' });
    expect(image).toHaveAttribute('src', '/morgentech_logo.png');
  });
});

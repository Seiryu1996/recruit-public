import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

describe('NotFound page', () => {
  it('renders not found message', async () => {
    const module = await import('../app/not-found');
    const NotFound = module.default;

    render(<NotFound />);

    expect(screen.getByText('求人が見つかりませんでした')).toBeInTheDocument();
    expect(screen.getByText('公開サイトの URL を確認するか、別の求人をご覧ください。')).toBeInTheDocument();
  });
});

import { fireEvent, render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import SafeThumbnail from '../app/components/SafeThumbnail';

describe('SafeThumbnail', () => {
  const baseProps = {
    alt: '求人サムネイル',
    width: 300,
    height: 200,
  };

  it('renders fallback icon when thumbnail is empty', () => {
    render(<SafeThumbnail {...baseProps} thumbnail="" fallbackIcon="🧪" />);

    expect(screen.getByText('🧪')).toBeInTheDocument();
  });

  it('adjusts icon size when width is large', () => {
    render(<SafeThumbnail {...baseProps} width={500} thumbnail="" fallbackIcon="⭐" />);

    const iconWrapper = screen.getByText('⭐');
    expect(iconWrapper.closest('.job-icon')).toHaveStyle({ fontSize: '4rem' });
  });

  it('renders image when thumbnail is provided', () => {
    render(<SafeThumbnail {...baseProps} thumbnail="abcdef" />);

    const img = screen.getByRole('img', { name: '求人サムネイル' });
    expect(img).toHaveAttribute('src', 'data:image/jpeg;base64,abcdef');
  });

  it('keeps existing data url intact', () => {
    const dataUrl = 'data:image/png;base64,xyz';
    render(<SafeThumbnail {...baseProps} thumbnail={dataUrl} />);

    const img = screen.getByRole('img', { name: '求人サムネイル' });
    expect(img).toHaveAttribute('src', dataUrl);
  });

  it('switches to fallback icon after image load error', () => {
    const handleError = vi.fn();
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    render(
      <SafeThumbnail
        {...baseProps}
        thumbnail="broken"
        fallbackIcon="💔"
        onError={handleError}
      />
    );

    const img = screen.getByRole('img', { name: '求人サムネイル' });
    fireEvent.error(img);

    expect(handleError).toHaveBeenCalledTimes(1);
    expect(screen.getByText('💔')).toBeInTheDocument();
    expect(warnSpy).toHaveBeenCalled();
    warnSpy.mockRestore();
  });
});

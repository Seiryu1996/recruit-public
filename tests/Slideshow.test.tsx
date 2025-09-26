import { fireEvent, render, screen } from '@testing-library/react';
import { act } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Slideshow from '../app/components/Slideshow';

const sampleImages = [
  {
    id: 1,
    title: 'Slide 1',
    description: 'First slide',
    imageData: 'image1',
    mimeType: 'image/png',
    sortOrder: 1,
    isActive: true,
    createdAt: '2024-01-01',
  },
  {
    id: 2,
    title: 'Slide 2',
    description: 'Second slide',
    imageData: 'image2',
    mimeType: 'image/png',
    sortOrder: 2,
    isActive: true,
    createdAt: '2024-01-02',
  },
];

describe('Slideshow component', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns null when there are no images', () => {
    const { container } = render(<Slideshow images={[]} />);
    expect(container.firstChild).toBeNull();
  });

  it('cycles through slides automatically', () => {
    const { unmount } = render(<Slideshow images={sampleImages} />);

    expect(screen.getByText('Slide 1').closest('.slide')).toHaveClass('active');

    act(() => {
      vi.advanceTimersByTime(5000);
    });

    expect(screen.getByText('Slide 2').closest('.slide')).toHaveClass('active');

    act(() => {
      vi.advanceTimersByTime(5000);
    });

    expect(screen.getByText('Slide 1').closest('.slide')).toHaveClass('active');

    unmount();
  });

  it('navigates via buttons and indicators', () => {
    render(<Slideshow images={sampleImages} />);

    fireEvent.click(screen.getByRole('button', { name: '次のスライド' }));
    expect(screen.getByText('Slide 2').closest('.slide')).toHaveClass('active');

    fireEvent.click(screen.getByRole('button', { name: '前のスライド' }));
    expect(screen.getByText('Slide 1').closest('.slide')).toHaveClass('active');

    // wrap around to last slide
    fireEvent.click(screen.getByRole('button', { name: '前のスライド' }));
    expect(screen.getByText('Slide 2').closest('.slide')).toHaveClass('active');

    // wrap around to first slide
    fireEvent.click(screen.getByRole('button', { name: '次のスライド' }));
    expect(screen.getByText('Slide 1').closest('.slide')).toHaveClass('active');

    const indicators = screen.getAllByRole('button', { name: /スライド/ });
    fireEvent.click(indicators[1]);
    expect(screen.getByText('Slide 2').closest('.slide')).toHaveClass('active');
  });

  it('hides navigation when only one image is provided', () => {
    render(<Slideshow images={[sampleImages[0]]} />);

    expect(screen.queryByRole('button', { name: '前のスライド' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '次のスライド' })).not.toBeInTheDocument();
  });
});

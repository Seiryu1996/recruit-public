import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';
import React from 'react';

// Expose React globally so components using the new JSX transform work in tests
// eslint-disable-next-line @typescript-eslint/no-explicit-any
(globalThis as any).React = React;

vi.mock('next/link', () => ({
  __esModule: true,
  default: React.forwardRef<HTMLAnchorElement, React.ComponentProps<'a'>>(
    ({ href, children, ...props }, ref) => (
      <a href={typeof href === 'string' ? href : href?.toString()} ref={ref} {...props}>
        {children}
      </a>
    )
  ),
}));

vi.mock('next/image', () => ({
  __esModule: true,
  default: ({ src, alt, priority: _priority, fill: _fill, ...props }: React.ImgHTMLAttributes<HTMLImageElement> & { priority?: boolean; fill?: boolean }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={typeof src === 'string' ? src : src?.toString()} alt={alt ?? ''} {...props} />
  ),
}));

import { describe, expect, it } from 'vitest';

describe('next.config', () => {
  it('exports config with webpack watcher for dev', async () => {
    const configModule = await import('../next.config.mjs');
    const result = configModule.default.webpack({ watchOptions: {} } as any, { dev: true } as any);

    expect(configModule.default.output).toBe('standalone');
    expect(configModule.default.reactStrictMode).toBe(true);
    expect(result.watchOptions).toEqual({ poll: 1000, aggregateTimeout: 300 });
  });

  it('does not mutate watchOptions when not in dev', async () => {
    const configModule = await import('../next.config.mjs');
    const initialConfig = { watchOptions: undefined } as any;
    const result = configModule.default.webpack(initialConfig, { dev: false } as any);

    expect(result.watchOptions).toBeUndefined();
  });
});

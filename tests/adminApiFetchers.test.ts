import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

describe('admin API fetch helpers', () => {
  const originalEnv = { ...process.env };
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    process.env.ADMIN_API_BASE_URL = 'https://api.example.com';
    process.env.ADMIN_API_KEY = 'secret';
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
    process.env.ADMIN_API_BASE_URL = originalEnv.ADMIN_API_BASE_URL;
    if (originalEnv.ADMIN_API_KEY === undefined) {
      delete process.env.ADMIN_API_KEY;
    } else {
      process.env.ADMIN_API_KEY = originalEnv.ADMIN_API_KEY;
    }
  });

  it('fetchJobs requests jobs list and returns array', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue({ jobs: [{ id: '1', title: 'Dev', summary: 'Build things', department: 'Engineering', location: 'Tokyo', publishedAt: '2024-06-01' }] }),
      headers: new Headers({ 'content-type': 'application/json' }),
    } as unknown as Response);

    const { fetchJobs } = await import('../lib/admin-api');
    const result = await fetchJobs();

    expect(fetchMock).toHaveBeenCalledWith('https://api.example.com/api/jobs', expect.objectContaining({
      headers: expect.objectContaining({ 'x-api-key': 'secret' }),
      next: { revalidate: 300 },
    }));

    expect(result).toHaveLength(1);
    expect(result[0].title).toBe('Dev');
  });

  it('fetchJobs falls back to empty array when payload lacks jobs field', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue({}),
      headers: new Headers({ 'content-type': 'application/json' }),
    } as unknown as Response);

    const { fetchJobs } = await import('../lib/admin-api');
    const result = await fetchJobs();

    expect(result).toEqual([]);
  });

  it('fetchJob returns null on 404', async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 404,
      text: vi.fn().mockResolvedValue('Not Found'),
      headers: new Headers({ 'content-type': 'text/plain' }),
    } as unknown as Response);

    const { fetchJob } = await import('../lib/admin-api');
    const result = await fetchJob('missing-id');

    expect(result).toBeNull();
  });

  it('fetchJob returns job detail when found', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue({ job: { id: 'job-1', title: 'Engineer', summary: 'Build', department: 'Dev', location: 'Tokyo', publishedAt: '2024-01-01' } }),
      headers: new Headers({ 'content-type': 'application/json' }),
    } as unknown as Response);

    const { fetchJob } = await import('../lib/admin-api');
    const result = await fetchJob('job-1');

    expect(result?.id).toBe('job-1');
  });

  it('fetchSiteContent returns null if request fails', async () => {
    fetchMock.mockRejectedValue(new Error('network down'));
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    const { fetchSiteContent } = await import('../lib/admin-api');
    const result = await fetchSiteContent();

    expect(result).toBeNull();
    expect(consoleSpy).toHaveBeenCalled();

    consoleSpy.mockRestore();
  });

  it('fetchSiteContent returns site content on success', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue({ siteContent: { id: 1, title: 'Site', description: 'Desc', companyName: 'MorgenTech', contactEmail: 'info@example.com', createdAt: '', updatedAt: '' } }),
      headers: new Headers({ 'content-type': 'application/json' }),
    } as unknown as Response);

    const { fetchSiteContent } = await import('../lib/admin-api');
    const content = await fetchSiteContent();

    expect(content?.title).toBe('Site');
  });

  it('fetchSocialLinks returns flattened links data', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue({
        success: true,
        data: {
          links: [
            { id: 1, name: 'X', url: 'https://x.example', platform: 'X', category: 'FOOTER', isActive: true, sortOrder: 1, icon: 'x', description: 'X' },
          ],
          linksByCategory: {},
          total: 1,
        },
      }),
      headers: new Headers({ 'content-type': 'application/json' }),
    } as unknown as Response);

    const { fetchSocialLinks } = await import('../lib/admin-api');
    const result = await fetchSocialLinks();

    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('X');
  });

  it('fetchSocialLinks returns empty array when payload missing links', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue({ success: true, data: {} }),
      headers: new Headers({ 'content-type': 'application/json' }),
    } as unknown as Response);

    const { fetchSocialLinks } = await import('../lib/admin-api');
    const result = await fetchSocialLinks();

    expect(result).toEqual([]);
  });

  it('fetchSlideshow filters inactive images and sorts by sortOrder', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue({
        success: true,
        data: {
          images: [
            { id: 1, title: 'B', description: 'second', imageData: 'abc', mimeType: 'image/png', sortOrder: 2, isActive: true, createdAt: '2024-01-02' },
            { id: 2, title: 'A', description: 'first', imageData: 'def', mimeType: 'image/png', sortOrder: 1, isActive: true, createdAt: '2024-01-01' },
            { id: 3, title: 'Hidden', description: 'inactive', imageData: 'ghi', mimeType: 'image/png', sortOrder: 0, isActive: false, createdAt: '2024-01-03' },
          ],
          total: 3,
        },
      }),
      headers: new Headers({ 'content-type': 'application/json' }),
    } as unknown as Response);

    const { fetchSlideshow } = await import('../lib/admin-api');
    const result = await fetchSlideshow();

    expect(result).toHaveLength(2);
    expect(result[0].title).toBe('A');
    expect(result[1].title).toBe('B');
  });

  it('fetchSlideshow returns empty array when payload has no images', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue({ success: true, data: { total: 0 } }),
      headers: new Headers({ 'content-type': 'application/json' }),
    } as unknown as Response);

    const { fetchSlideshow } = await import('../lib/admin-api');
    const result = await fetchSlideshow();

    expect(result).toEqual([]);
  });

  it('throws when required environment variables are missing', async () => {
    delete process.env.ADMIN_API_BASE_URL;
    const { fetchJobs } = await import('../lib/admin-api');

    await expect(fetchJobs()).rejects.toThrow('ADMIN_API_BASE_URL is not configured');
  });

  it('throws when API key is missing', async () => {
    delete process.env.ADMIN_API_KEY;
    const { fetchJobs } = await import('../lib/admin-api');

    await expect(fetchJobs()).rejects.toThrow('ADMIN_API_KEY is not configured');
  });

  it('rethrows unexpected errors from fetchJob', async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 500,
      text: vi.fn().mockResolvedValue('Boom'),
      headers: new Headers({ 'content-type': 'text/plain' }),
    } as unknown as Response);

    const { fetchJob } = await import('../lib/admin-api');

    await expect(fetchJob('broken')).rejects.toThrow('Admin API error (500): Boom');
  });

  it('returns empty list when fetching social links fails', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    fetchMock.mockRejectedValue(new Error('timeout'));

    const { fetchSocialLinks } = await import('../lib/admin-api');
    const links = await fetchSocialLinks();

    expect(links).toEqual([]);
    expect(consoleSpy).toHaveBeenCalled();
    consoleSpy.mockRestore();
  });

  it('returns empty slideshow when API call fails', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    fetchMock.mockRejectedValue(new Error('timeout'));

    const { fetchSlideshow } = await import('../lib/admin-api');
    const images = await fetchSlideshow();

    expect(images).toEqual([]);
    expect(consoleSpy).toHaveBeenCalled();
    consoleSpy.mockRestore();
  });
});

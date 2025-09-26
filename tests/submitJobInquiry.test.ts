import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

describe('submitJobInquiry', () => {
  const originalEnv = { ...process.env };
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.resetModules();
    fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    process.env.ADMIN_API_BASE_URL = 'https://api.example.com';
    process.env.ADMIN_API_KEY = 'test-key';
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

  it('sends a job inquiry to the admin API and returns details', async () => {
    const responseJson = { message: 'registered', details: 'details message' };
    fetchMock.mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue(responseJson),
      headers: new Headers({ 'content-type': 'application/json' }),
    } as unknown as Response);

    const { submitJobInquiry } = await import('../lib/admin-api');

    const result = await submitJobInquiry('job-123', {
      applicantName: 'Alice Example',
      email: 'alice@example.com',
      phone: '09012345678',
      message: '気になったので連絡しました。',
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('https://api.example.com/api/job-inquiries');
    expect(init?.method).toBe('POST');
    expect(init?.headers).toEqual({ 'x-api-key': 'test-key' });

    const body = init?.body as FormData;
    expect(body.get('jobId')).toBe('job-123');
    expect(body.get('applicantName')).toBe('Alice Example');
    expect(body.get('email')).toBe('alice@example.com');
    expect(body.get('phone')).toBe('09012345678');
    expect(body.get('message')).toBe('気になったので連絡しました。');

    expect(result).toEqual({
      success: true,
      message: 'registered',
      details: 'ご登録いただいたメールアドレスに確認メールが送信される場合があります。担当者からの回答をお待ちください。',
    });
  });

  it('throws an error when the admin API responds with failure', async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 400,
      json: vi.fn().mockResolvedValue({ error: 'Bad Request' }),
      headers: new Headers({ 'content-type': 'application/json' }),
    } as unknown as Response);

    const { submitJobInquiry } = await import('../lib/admin-api');

    await expect(
      submitJobInquiry('job-456', {
        applicantName: 'Bob Example',
        email: 'bob@example.com',
      })
    ).rejects.toThrow('Bad Request');

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('includes response text when admin API returns non-JSON error', async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 502,
      headers: new Headers({ 'content-type': 'text/plain' }),
      text: vi.fn().mockResolvedValue('Bad gateway'),
    } as unknown as Response);

    const { submitJobInquiry } = await import('../lib/admin-api');

    await expect(
      submitJobInquiry('job-789', {
        applicantName: 'Carol Example',
        email: 'carol@example.com',
      })
    ).rejects.toThrow('Admin API error (502): Bad gateway');
  });

  it('falls back to default message when JSON error lacks message field', async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 422,
      json: vi.fn().mockResolvedValue({}),
      headers: new Headers({ 'content-type': 'application/json' }),
    } as unknown as Response);

    const { submitJobInquiry } = await import('../lib/admin-api');

    await expect(
      submitJobInquiry('job-457', {
        applicantName: 'Dana Example',
        email: 'dana@example.com',
      })
    ).rejects.toThrow('お問い合わせの送信に失敗しました');
  });

  it('falls back to default success message when API omits it', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue({}),
      headers: new Headers({ 'content-type': 'application/json' }),
    } as unknown as Response);

    const { submitJobInquiry } = await import('../lib/admin-api');

    const result = await submitJobInquiry('job-123', {
      applicantName: 'Alice Example',
      email: 'alice@example.com',
    });

    expect(result).toEqual({
      success: true,
      message: 'お問い合わせを受け付けました',
      details: 'ご登録いただいたメールアドレスに確認メールが送信される場合があります。担当者からの回答をお待ちください。',
    });
  });

  it('handles invalid JSON error responses gracefully', async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 503,
      json: vi.fn().mockRejectedValue(new Error('Invalid JSON')),
      headers: new Headers({ 'content-type': 'application/json' }),
    } as unknown as Response);

    const { submitJobInquiry } = await import('../lib/admin-api');

    await expect(
      submitJobInquiry('job-458', {
        applicantName: 'Frank Example',
        email: 'frank@example.com',
      })
    ).rejects.toThrow('お問い合わせの送信に失敗しました');
  });

  it('reads error text when content-type header is missing', async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 500,
      headers: { get: () => null } as unknown as Headers,
      text: vi.fn().mockResolvedValue('Server unavailable'),
    } as unknown as Response);

    const { submitJobInquiry } = await import('../lib/admin-api');

    await expect(
      submitJobInquiry('job-459', {
        applicantName: 'Grace Example',
        email: 'grace@example.com',
      })
    ).rejects.toThrow('Admin API error (500): Server unavailable');
  });
});

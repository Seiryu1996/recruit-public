import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('next/server', () => ({
  NextResponse: {
    json: (body: unknown, init?: ResponseInit) =>
      new Response(JSON.stringify(body), {
        status: init?.status ?? 200,
        headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
      }),
  },
}));

vi.mock('../lib/admin-api', async () => {
  const actual = await vi.importActual<typeof import('../lib/admin-api')>('../lib/admin-api');
  return {
    ...actual,
    submitJobInquiry: vi.fn(),
  };
});

const adminApi = await import('../lib/admin-api');
const submitJobInquiryMock = adminApi.submitJobInquiry as unknown as ReturnType<typeof vi.fn>;

describe('POST /api/job-inquiries', () => {
  let consoleErrorSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    vi.clearAllMocks();
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  it('returns 400 when required fields are missing', async () => {
    const { POST } = await import('../app/api/job-inquiries/route');

    const request = new Request('http://localhost/api/job-inquiries', {
      method: 'POST',
      body: JSON.stringify({}),
    });

    const response = await POST(request);
    expect(response.status).toBe(400);
    expect(submitJobInquiryMock).not.toHaveBeenCalled();

    const payload = await response.json();
    expect(payload).toEqual({ success: false, error: '必須項目が不足しています。' });
  });

  it('delegates to submitJobInquiry and returns success payload', async () => {
    const { POST } = await import('../app/api/job-inquiries/route');

    submitJobInquiryMock.mockResolvedValue({
      success: true,
      message: 'お問い合わせを受け付けました',
      details: '担当者より連絡いたします。',
    });

    const requestBody = {
      jobId: 'job-789',
      applicantName: 'Carol Example',
      email: 'carol@example.com',
      phone: '08099998888',
      message: '詳細を知りたいです。',
    };

    const request = new Request('http://localhost/api/job-inquiries', {
      method: 'POST',
      body: JSON.stringify(requestBody),
      headers: { 'Content-Type': 'application/json' },
    });

    const response = await POST(request);

    expect(response.status).toBe(200);
    expect(submitJobInquiryMock).toHaveBeenCalledWith('job-789', {
      applicantName: 'Carol Example',
      email: 'carol@example.com',
      phone: '08099998888',
      message: '詳細を知りたいです。',
    });

    const payload = await response.json();
    expect(payload).toEqual({
      success: true,
      message: 'お問い合わせを受け付けました',
      details: '担当者より連絡いたします。',
    });
  });

  it('returns 500 when submitJobInquiry throws', async () => {
    const { POST } = await import('../app/api/job-inquiries/route');

    submitJobInquiryMock.mockRejectedValue(new Error('アップストリームでエラーが発生しました'));

    const request = new Request('http://localhost/api/job-inquiries', {
      method: 'POST',
      body: JSON.stringify({
        jobId: 'job-999',
        applicantName: 'Dave Example',
        email: 'dave@example.com',
      }),
      headers: { 'Content-Type': 'application/json' },
    });

    const response = await POST(request);

    expect(response.status).toBe(500);
    const payload = await response.json();
    expect(payload).toEqual({
      success: false,
      error: 'アップストリームでエラーが発生しました',
    });
  });

  it('falls back to generic error message when thrown value lacks message', async () => {
    const { POST } = await import('../app/api/job-inquiries/route');

    submitJobInquiryMock.mockRejectedValue({});

    const request = new Request('http://localhost/api/job-inquiries', {
      method: 'POST',
      body: JSON.stringify({
        jobId: 'job-888',
        applicantName: 'Eve Example',
        email: 'eve@example.com',
      }),
      headers: { 'Content-Type': 'application/json' },
    });

    const response = await POST(request);
    expect(response.status).toBe(500);
    const payload = await response.json();
    expect(payload).toEqual({
      success: false,
      error: 'お問い合わせの送信に失敗しました',
    });
  });
});

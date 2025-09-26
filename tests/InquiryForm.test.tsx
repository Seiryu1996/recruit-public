import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import InquiryForm from '../app/components/InquiryForm';

describe('InquiryForm component', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
    fetchMock.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  const fillForm = async (options?: { phone?: string; message?: string }) => {
    const user = userEvent.setup();
    await user.type(screen.getByLabelText(/お名前/), '山田 太郎');
    await user.type(screen.getByLabelText(/メールアドレス/), 'taro@example.com');

    const phoneInput = screen.getByLabelText('電話番号');
    if (options?.phone !== undefined) {
      if (options.phone.length > 0) {
        await user.type(phoneInput, options.phone);
      }
    }

    const messageInput = screen.getByLabelText('お問い合わせ内容');
    if (options?.message !== undefined) {
      if (options.message.length > 0) {
        await user.type(messageInput, options.message);
      }
    }

    return user;
  };

  it('shows confirmation step with entered values', async () => {
    render(<InquiryForm jobId="job-1" jobTitle="エンジニア" />);

    const user = await fillForm();
    await user.click(screen.getByRole('button', { name: /内容を確認する/ }));

    expect(screen.getByText('お問い合わせ内容の確認')).toBeInTheDocument();
    expect(screen.getByText('エンジニア')).toBeInTheDocument();
    expect(screen.getByText('山田 太郎')).toBeInTheDocument();
    expect(screen.getByText('taro@example.com')).toBeInTheDocument();
    expect(screen.queryByText('09012345678')).not.toBeInTheDocument();
    expect(screen.queryByText('詳細を教えてください')).not.toBeInTheDocument();
  });

  it('submits inquiry successfully and shows success message', async () => {
    render(<InquiryForm jobId="job-2" jobTitle="デザイナー" />);

    const user = await fillForm({ phone: '09012345678', message: '詳細を教えてください' });

    fetchMock.mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue({
        success: true,
        message: '受付しました',
        details: '担当より連絡します',
      }),
      headers: new Headers({ 'content-type': 'application/json' }),
    } as unknown as Response);

    await user.click(screen.getByRole('button', { name: /内容を確認する/ }));
    expect(screen.getByText('09012345678')).toBeInTheDocument();
    expect(screen.getByText('詳細を教えてください')).toBeInTheDocument();
    const submitButton = await screen.findByRole('button', { name: /送信する/ });
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('お問い合わせを受け付けました')).toBeInTheDocument();
    });

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/job-inquiries',
      expect.objectContaining({ method: 'POST' })
    );

    const payload = JSON.parse((fetchMock.mock.calls[0][1] as RequestInit).body as string);
    expect(payload).toMatchObject({
      jobId: 'job-2',
      applicantName: '山田 太郎',
      email: 'taro@example.com',
      phone: '09012345678',
      message: '詳細を教えてください',
    });
    expect(screen.getByText(/担当より連絡します/)).toBeInTheDocument();

    const reloadSpy = vi.fn();
    const originalLocation = window.location;
    Object.defineProperty(window, 'location', {
      value: { reload: reloadSpy } as Location,
      configurable: true,
    });

    await user.click(screen.getByRole('button', { name: /新しいお問い合わせ/ }));
    expect(reloadSpy).toHaveBeenCalled();

    Object.defineProperty(window, 'location', {
      value: originalLocation,
      configurable: true,
    });
  });

  it('falls back to default success details when API omits them', async () => {
    render(<InquiryForm jobId="job-5" jobTitle="カスタマーサポート" />);

    const user = await fillForm();

    fetchMock.mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue({ success: true, message: '受付しました' }),
      headers: new Headers({ 'content-type': 'application/json' }),
    } as unknown as Response);

    await user.click(screen.getByRole('button', { name: /内容を確認する/ }));
    await user.click(screen.getByRole('button', { name: /送信する/ }));

    await waitFor(() => {
      expect(screen.getByText(/お問い合わせを受け付けました/)).toBeInTheDocument();
    });

    const payload = JSON.parse((fetchMock.mock.calls[0][1] as RequestInit).body as string);
    expect(payload).toMatchObject({
      jobId: 'job-5',
      applicantName: '山田 太郎',
      email: 'taro@example.com',
    });
    expect(payload).not.toHaveProperty('phone');
    expect(payload).not.toHaveProperty('message');

    expect(screen.getByText(/担当者からの回答をお待ちください。/)).toBeInTheDocument();
  });

  it('returns to form when user cancels confirmation', async () => {
    render(<InquiryForm jobId="job-3" jobTitle="PM" />);
    const user = await fillForm();

    await user.click(screen.getByRole('button', { name: /内容を確認する/ }));
    await user.click(screen.getByRole('button', { name: /戻って修正/ }));

    expect(screen.getByRole('button', { name: /内容を確認する/ })).toBeInTheDocument();
  });

  it('shows error when submission fails', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(<InquiryForm jobId="job-4" jobTitle="QA" />);

    const user = await fillForm({ phone: '09012345678', message: '詳細を教えてください' });

    fetchMock.mockResolvedValue({
      ok: false,
      json: vi.fn().mockResolvedValue({ error: '送信エラー' }),
      headers: new Headers({ 'content-type': 'application/json' }),
    } as unknown as Response);

    await user.click(screen.getByRole('button', { name: /内容を確認する/ }));
    const submitButton = await screen.findByRole('button', { name: /送信する/ });
    await user.click(submitButton);

    await waitFor(() => {
      expect(consoleSpy).toHaveBeenCalled();
    });

    expect(screen.getByText(/お問い合わせ内容の確認/)).toBeInTheDocument();
    expect(screen.getByText(/送信する/)).toBeInTheDocument();
    expect(screen.getByText('送信エラー')).toBeInTheDocument();

    consoleSpy.mockRestore();
  });

  it('shows default error message when JSON error payload has no message', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(<InquiryForm jobId="job-7" jobTitle="セールス" />);

    const user = await fillForm({ phone: '', message: '' });

    fetchMock.mockResolvedValue({
      ok: false,
      json: vi.fn().mockResolvedValue({}),
      headers: new Headers({ 'content-type': 'application/json' }),
    } as unknown as Response);

    await user.click(screen.getByRole('button', { name: /内容を確認する/ }));
    const submitButton = await screen.findByRole('button', { name: /送信する/ });
    await user.click(submitButton);

    await waitFor(() => {
      expect(consoleSpy).toHaveBeenCalled();
    });

    expect(screen.getByText('お問い合わせの送信に失敗しました')).toBeInTheDocument();

    consoleSpy.mockRestore();
  });

  it('falls back to default error message when thrown value is not an Error instance', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(<InquiryForm jobId="job-6" jobTitle="サポート" />);

    const user = await fillForm();

    fetchMock.mockRejectedValue('network down');

    await user.click(screen.getByRole('button', { name: /内容を確認する/ }));
    const submitButton = await screen.findByRole('button', { name: /送信する/ });
    await user.click(submitButton);

    await waitFor(() => {
      expect(consoleSpy).toHaveBeenCalled();
    });

    expect(screen.getByText('お問い合わせの送信に失敗しました')).toBeInTheDocument();

    consoleSpy.mockRestore();
  });
});

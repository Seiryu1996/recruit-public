import { NextResponse } from 'next/server';
import { submitJobInquiry, type JobInquiryPayload } from '../../../lib/admin-api';

type JobInquiryRequestBody = JobInquiryPayload & { jobId?: string };

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as JobInquiryRequestBody;
    const { jobId, applicantName, email, phone, message } = body;

    if (!jobId || !applicantName || !email) {
      return NextResponse.json(
        { success: false, error: '必須項目が不足しています。' },
        { status: 400 }
      );
    }

    const result = await submitJobInquiry(jobId, {
      applicantName,
      email,
      phone,
      message,
    });

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error('Failed to submit job inquiry:', error);
    const message =
      error instanceof Error && error.message
        ? error.message
        : 'お問い合わせの送信に失敗しました';

    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}

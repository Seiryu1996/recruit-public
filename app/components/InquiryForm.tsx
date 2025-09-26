'use client';

import { useState } from 'react';
import type { JobInquiryResponse } from '../../lib/admin-api';

interface InquiryFormProps {
  jobId: string;
  jobTitle: string;
}

interface InquiryFormValues {
  applicantName: string;
  email: string;
  phone?: string;
  message?: string;
}

export default function InquiryForm({ jobId, jobTitle }: InquiryFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [formValues, setFormValues] = useState<InquiryFormValues | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successDetails, setSuccessDetails] = useState<string>('');

  const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);

    const applicantName = (data.get('applicantName') as string).trim();
    const email = (data.get('email') as string).trim();
    const phone = (data.get('phone') as string)?.trim();
    const message = (data.get('message') as string)?.trim();

    const values: InquiryFormValues = { applicantName, email };
    if (phone) values.phone = phone;
    if (message) values.message = message;

    setFormValues(values);
    setShowConfirmation(true);
    setError(null);
  };

  const handleConfirmedSubmit = async () => {
    const currentValues = formValues!;

    setIsSubmitting(true);
    setError(null);

    try {
      const payload: Record<string, string> = {
        jobId,
        applicantName: currentValues.applicantName,
        email: currentValues.email,
      };
      if (currentValues.phone) payload.phone = currentValues.phone;
      if (currentValues.message) payload.message = currentValues.message;

      const response = await fetch('/api/job-inquiries', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(errorData?.error || 'お問い合わせの送信に失敗しました');
      }

      const result = (await response.json()) as JobInquiryResponse;

      console.log('Inquiry submission success:', result);
      
      setSuccessDetails(result.details || '担当者からの回答をお待ちください。');
      setIsSubmitted(true);
      setShowConfirmation(false);
    } catch (error) {
      console.error('Failed to submit inquiry:', error);
      setError(error instanceof Error ? error.message : 'お問い合わせの送信に失敗しました');
      setShowConfirmation(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    setShowConfirmation(false);
    setFormValues(null);
  };

  if (isSubmitted) {
    return (
      <div className="inquiry-success">
        <div className="success-icon">✅</div>
        <h3>お問い合わせを受け付けました</h3>
        <p>
          「{jobTitle}」に関するお問い合わせを承りました。<br />
          {successDetails}
        </p>
        <div className="success-actions">
          <button 
            onClick={() => window.location.reload()} 
            className="new-inquiry-button"
          >
            新しいお問い合わせ
          </button>
        </div>
      </div>
    );
  }

  if (showConfirmation && formValues) {
    const { applicantName, email, phone, message } = formValues;

    return (
      <div className="inquiry-confirmation">
        <h3>お問い合わせ内容の確認</h3>
        <p className="confirmation-description">
          以下の内容でお問い合わせを送信しますか？
        </p>
        
        <div className="confirmation-details">
          <div className="confirm-row">
            <span className="confirm-label">求人:</span>
            <span className="confirm-value">{jobTitle}</span>
          </div>
          <div className="confirm-row">
            <span className="confirm-label">お名前:</span>
            <span className="confirm-value">{applicantName}</span>
          </div>
          <div className="confirm-row">
            <span className="confirm-label">メールアドレス:</span>
            <span className="confirm-value">{email}</span>
          </div>
          {phone && (
            <div className="confirm-row">
              <span className="confirm-label">電話番号:</span>
              <span className="confirm-value">{phone}</span>
            </div>
          )}
          {message && (
            <div className="confirm-row">
              <span className="confirm-label">お問い合わせ内容:</span>
              <span className="confirm-value message-preview">{message}</span>
            </div>
          )}
        </div>

        {error && (
          <div className="error-message">
            <span className="error-icon">⚠️</span>
            {error}
          </div>
        )}

        <div className="confirmation-buttons">
          <button
            type="button"
            onClick={handleCancel}
            className="cancel-button"
            disabled={isSubmitting}
          >
            <span className="cancel-icon">↩️</span>
            戻って修正
          </button>
          <button
            type="button"
            onClick={handleConfirmedSubmit}
            className="confirm-button"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <span className="loading-spinner">⏳</span>
                送信中...
              </>
            ) : (
              <>
                <span className="submit-icon">📧</span>
                送信する
              </>
            )}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="inquiry-form-container">
      <h3>この求人についてお問い合わせ</h3>
      <p className="inquiry-description">
        「{jobTitle}」について詳しく知りたい方は、下記フォームよりお気軽にお問い合わせください。
      </p>
      
      <form onSubmit={handleFormSubmit} className="inquiry-form">
        <div className="form-group">
          <label htmlFor="applicantName">
            お名前 <span className="required">*</span>
          </label>
          <input
            type="text"
            id="applicantName"
            name="applicantName"
            required
            placeholder="山田 太郎"
          />
        </div>

        <div className="form-group">
          <label htmlFor="email">
            メールアドレス <span className="required">*</span>
          </label>
          <input
            type="email"
            id="email"
            name="email"
            required
            placeholder="example@email.com"
          />
        </div>

        <div className="form-group">
          <label htmlFor="phone">電話番号</label>
          <input
            type="tel"
            id="phone"
            name="phone"
            placeholder="090-1234-5678"
          />
        </div>

        <div className="form-group">
          <label htmlFor="message">お問い合わせ内容</label>
          <textarea
            id="message"
            name="message"
            rows={5}
            placeholder="ご質問やご相談がございましたら、こちらにご記入ください。"
          />
        </div>

        <button
          type="submit"
          className="submit-button"
        >
          <span className="submit-icon">👀</span>
          内容を確認する
        </button>
      </form>
    </div>
  );
}

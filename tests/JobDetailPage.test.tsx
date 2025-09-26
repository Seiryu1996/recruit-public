import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const fetchJobMock = vi.fn();
const fetchSiteContentMock = vi.fn();
const fetchSocialLinksMock = vi.fn();
const notFoundMock = vi.fn();

vi.mock('../lib/admin-api', () => ({
  fetchJob: fetchJobMock,
  fetchSiteContent: fetchSiteContentMock,
  fetchSocialLinks: fetchSocialLinksMock,
}));

vi.mock('next/navigation', () => ({
  notFound: notFoundMock,
}));

describe('JobDetailPage', () => {
  beforeEach(() => {
    fetchJobMock.mockReset();
    fetchSiteContentMock.mockReset();
    fetchSocialLinksMock.mockReset();
    notFoundMock.mockReset();
  });

  it('renders job details and inquiry form when job exists', async () => {
    fetchJobMock.mockResolvedValue({
      id: 'job-123',
      title: 'バックエンドエンジニア',
      summary: 'API の設計と開発',
      department: '開発部',
      location: '大阪',
      publishedAt: '2024-05-20T00:00:00.000Z',
      contentHtml: '<p>仕事内容</p>',
      contentCss: '.job-content { color: red; }',
      thumbnail: 'thumb',
    });

    fetchSiteContentMock.mockResolvedValue({
      id: 1,
      title: 'Site',
      description: 'desc',
      companyName: 'モーゲンテック',
      contactEmail: 'info@example.com',
      createdAt: '',
      updatedAt: '',
      footerText: '',
      headerText: '',
      siteUrl: 'https://corp.example.com',
      snsLinks: [],
    });

    fetchSocialLinksMock.mockResolvedValue([]);

    const module = await import('../app/jobs/[id]/page');
    const JobDetailPage = module.default;
    const element = await JobDetailPage({ params: { id: 'job-123' } });

    render(element);

    expect(screen.getByText('バックエンドエンジニア')).toBeInTheDocument();
    expect(screen.getByText('API の設計と開発')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'この求人についてお問い合わせ' })).toBeInTheDocument();
    expect(notFoundMock).not.toHaveBeenCalled();
  });

  it('calls notFound when job is missing', async () => {
    fetchJobMock.mockResolvedValue(null);
    fetchSiteContentMock.mockResolvedValue(null);
    fetchSocialLinksMock.mockResolvedValue([]);
    notFoundMock.mockImplementation(() => {
      throw new Error('NEXT_NOT_FOUND');
    });

    const module = await import('../app/jobs/[id]/page');
    const JobDetailPage = module.default;

    await expect(JobDetailPage({ params: { id: 'missing-job' } })).rejects.toThrow('NEXT_NOT_FOUND');
  });

  it('falls back to default company name when site content is missing', async () => {
    fetchJobMock.mockResolvedValue({
      id: 'job-555',
      title: 'サポートエンジニア',
      summary: 'お客様対応',
      department: 'CS',
      location: 'Remote',
      publishedAt: '2024-06-20T00:00:00.000Z',
      contentHtml: '<p>Support tasks</p>',
    });

    fetchSiteContentMock.mockResolvedValue(null);
    fetchSocialLinksMock.mockResolvedValue([]);

    const module = await import('../app/jobs/[id]/page');
    const JobDetailPage = module.default;
    const element = await JobDetailPage({ params: { id: 'job-555' } });

    render(element);

    expect(screen.getAllByText('モーゲンテック')[0]).toBeInTheDocument();
  });
});

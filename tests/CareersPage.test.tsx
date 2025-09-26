import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const fetchJobsMock = vi.fn();
const fetchSiteContentMock = vi.fn();
const fetchSocialLinksMock = vi.fn();
const fetchSlideshowMock = vi.fn();

vi.mock('../lib/admin-api', () => ({
  fetchJobs: fetchJobsMock,
  fetchSiteContent: fetchSiteContentMock,
  fetchSocialLinks: fetchSocialLinksMock,
  fetchSlideshow: fetchSlideshowMock,
}));

describe('CareersPage', () => {
  beforeEach(() => {
    fetchJobsMock.mockReset();
    fetchSiteContentMock.mockReset();
    fetchSocialLinksMock.mockReset();
    fetchSlideshowMock.mockReset();
  });

  it('shows empty state when there are no jobs', async () => {
    fetchJobsMock.mockResolvedValue([]);
    fetchSiteContentMock.mockResolvedValue(null);
    fetchSocialLinksMock.mockResolvedValue([]);
    fetchSlideshowMock.mockResolvedValue([]);

    const module = await import('../app/page');
    const CareersPage = module.default;
    const element = await CareersPage();

    render(element);

    expect(screen.getByText('求人情報がありません')).toBeInTheDocument();
    expect(screen.getByText('現在公開中の求人がありません。後ほど再度ご確認ください。')).toBeInTheDocument();
  });

  it('renders job cards and slideshow when data is available', async () => {
    fetchJobsMock.mockResolvedValue([
      {
        id: 'job-1',
        title: 'ソフトウェアエンジニア',
        summary: '新規プロダクトの開発を担当します',
        department: '開発部',
        location: '東京',
        publishedAt: '2024-06-01T00:00:00.000Z',
        thumbnail: 'thumbnaildata',
      },
      {
        id: 'job-2',
        title: 'バックエンドエンジニア',
        summary: 'API の設計と開発',
        department: '開発部',
        location: '大阪',
        publishedAt: '2024-06-02T00:00:00.000Z',
        thumbnail: '',
      },
    ]);

    fetchSiteContentMock.mockResolvedValue({
      id: 1,
      title: 'Site',
      description: 'ようこそ',
      companyName: 'モーゲンテック',
      contactEmail: 'info@example.com',
      createdAt: '',
      updatedAt: '',
      footerText: '',
      headerText: '採用情報',
      siteUrl: 'https://corp.example.com',
      snsLinks: [],
    });

    fetchSocialLinksMock.mockResolvedValue([]);

    fetchSlideshowMock.mockResolvedValue([
      {
        id: 1,
        title: 'カルチャー',
        description: 'チーム紹介',
        imageData: 'xyz',
        mimeType: 'image/png',
        sortOrder: 1,
        isActive: true,
        createdAt: '2024-01-01',
      },
    ]);

    const module = await import('../app/page');
    const CareersPage = module.default;
    const element = await CareersPage();

    render(element);

    expect(screen.getByText('ソフトウェアエンジニア')).toBeInTheDocument();
    expect(screen.getByText('新規プロダクトの開発を担当します')).toBeInTheDocument();
    const detailLinks = screen.getAllByRole('link', { name: /詳細を見る/ });
    expect(detailLinks[0]).toHaveAttribute('href', '/jobs/job-1');
    expect(screen.getByText('バックエンドエンジニア')).toBeInTheDocument();
    expect(screen.getByText('カルチャー')).toBeInTheDocument();
  });
});

const API_BASE_URL = process.env.ADMIN_API_BASE_URL;
const API_KEY = process.env.ADMIN_API_KEY;

export interface JobSummary {
  id: string;
  title: string;
  summary: string;
  department: string;
  location: string;
  publishedAt: string;
  thumbnail?: string;
}

export interface JobDetail extends JobSummary {
  contentHtml?: string;
  contentCss?: string;
}

export interface SnsLink {
  id: number;
  name: string;
  url: string;
  platform: string;
  category: string;
  isActive: boolean;
  sortOrder: number;
  icon: string;
  description: string;
}

export interface SlideshowImage {
  id: number;
  title: string;
  description: string;
  imageData: string;
  mimeType: string;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
}

export interface SiteContent {
  id: number;
  title: string;
  description: string;
  companyName: string;
  contactEmail: string;
  headerText?: string;
  footerText?: string;
  primaryColor?: string;
  secondaryColor?: string;
  logoUrl?: string;
  siteUrl?: string;
  snsLinks?: SnsLink[];
  createdAt: string;
  updatedAt: string;
}

export interface JobInquiryPayload {
  applicantName: string;
  email: string;
  phone?: string;
  message?: string;
}

export interface JobInquiryResponse {
  success: boolean;
  message: string;
  details?: string;
}

function assertEnv() {
  if (!API_BASE_URL) {
    throw new Error('ADMIN_API_BASE_URL is not configured. Please set it in config/.env or deployment secrets.');
  }
  if (!API_KEY) {
    throw new Error('ADMIN_API_KEY is not configured. Please set it in config/.env or deployment secrets.');
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  assertEnv();
  const url = `${API_BASE_URL!.replace(/\/$/, '')}${path}`;

  const res = await fetch(url, {
    headers: {
      'x-api-key': API_KEY!,
      'content-type': 'application/json'
    },
    ...init
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Admin API error (${res.status}): ${body}`);
  }

  return (await res.json()) as T;
}

export async function fetchJobs(): Promise<JobSummary[]> {
  const data = await request<{ jobs: JobSummary[] }>('/api/jobs', {
    next: { revalidate: 300 }
  });
  return data.jobs ?? [];
}

export async function fetchJob(id: string): Promise<JobDetail | null> {
  try {
    const data = await request<{ job: JobDetail }>(`/api/jobs/${id}`, {
      next: { revalidate: 300 }
    });
    return data.job;
  } catch (error) {
    if (error instanceof Error && /404/.test(error.message)) {
      return null;
    }
    throw error;
  }
}

export async function fetchSiteContent(): Promise<SiteContent | null> {
  try {
    const data = await request<{ siteContent: SiteContent }>('/api/site-content', {
      next: { revalidate: 300 }
    });
    return data.siteContent;
  } catch (error) {
    console.error('Failed to fetch site content:', error);
    return null;
  }
}

export async function fetchSocialLinks(): Promise<SnsLink[]> {
  try {
    const response = await request<{
      success: boolean;
      data: {
        links: SnsLink[];
        linksByCategory: {
          [key: string]: SnsLink[];
        };
        total: number;
      };
    }>('/api/social-links', {
      next: { revalidate: 300 }
    });
    
    // Return all links without filtering
    return response.data?.links ?? [];
  } catch (error) {
    console.error('Failed to fetch social links:', error);
    return [];
  }
}

export async function fetchSlideshow(): Promise<SlideshowImage[]> {
  try {
    const response = await request<{
      success: boolean;
      data: {
        images: SlideshowImage[];
        total: number;
      };
    }>('/api/slideshow', {
      next: { revalidate: 300 }
    });

    const images = response.data?.images ?? [];
    const activeImages: SlideshowImage[] = [];
    for (const image of images) {
      if (!image.isActive) {
        continue;
      }
      activeImages.push(image);
    }

    return activeImages.sort((a, b) => a.sortOrder - b.sortOrder);
  } catch (error) {
    console.error('Failed to fetch slideshow:', error);
    return [];
  }
}

async function requestFormData<T>(path: string, formData: FormData): Promise<T> {
  assertEnv();
  const url = `${API_BASE_URL!.replace(/\/$/, '')}${path}`;

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'x-api-key': API_KEY!,
    },
    body: formData
  });

  if (!res.ok) {
    const contentType = res.headers.get('content-type') ?? '';
    if (contentType.includes('application/json')) {
      const errorData = await res.json().catch(() => null);
      const message =
        (errorData as { error?: string } | null)?.error || 'お問い合わせの送信に失敗しました';
      throw new Error(message);
    }

    const body = await res.text();
    throw new Error(`Admin API error (${res.status}): ${body}`);
  }

  return (await res.json()) as T;
}

export async function submitJobInquiry(jobId: string, formData: JobInquiryPayload): Promise<JobInquiryResponse> {
  assertEnv();

  const bodyData = new FormData();
  bodyData.append('jobId', jobId);
  bodyData.append('applicantName', formData.applicantName);
  bodyData.append('email', formData.email);
  if (formData.phone) bodyData.append('phone', formData.phone);
  if (formData.message) bodyData.append('message', formData.message);

  const responseData = await requestFormData<{ message?: string }>('/api/job-inquiries', bodyData);
  return {
    success: true,
    message: responseData.message || 'お問い合わせを受け付けました',
    details: 'ご登録いただいたメールアドレスに確認メールが送信される場合があります。担当者からの回答をお待ちください。'
  };
}

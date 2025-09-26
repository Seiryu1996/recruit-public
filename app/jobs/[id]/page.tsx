import { notFound } from 'next/navigation';
import Link from 'next/link';
import { fetchJob, fetchSiteContent, fetchSocialLinks } from '../../../lib/admin-api';
import Logo from '../../components/Logo';
import Footer from '../../components/Footer';
import SafeThumbnail from '../../components/SafeThumbnail';
import InquiryForm from '../../components/InquiryForm';

export const dynamic = 'force-dynamic';

interface JobPageProps {
  params: { id: string };
}

export default async function JobDetailPage({ params }: JobPageProps) {
  const [job, siteContent, snsLinks] = await Promise.all([
    fetchJob(params.id),
    fetchSiteContent(),
    fetchSocialLinks()
  ]);
  
  if (!job) {
    notFound();
  }

  const companyName = siteContent?.companyName || 'モーゲンテック';

  return (
    <>
      <header className="header">
        <div className="container">
          <div className="header-content">
            <Logo 
              width={50} 
              height={50} 
              showText={true}
              logoUrl={siteContent?.logoUrl}
              companyName={companyName}
            />
            <nav>
              <Link href="/" className="nav-link">採用情報</Link>
            </nav>
          </div>
        </div>
      </header>

      <main>
        <div className="container">
          <Link href="/" className="back-link">
            ← 求人一覧に戻る
          </Link>
          
          <div className="job-detail">
            {job.thumbnail && job.thumbnail.trim() && (
              <div className="job-detail-thumbnail">
                <SafeThumbnail
                  thumbnail={job.thumbnail}
                  alt={job.title}
                  width={800}
                  height={400}
                  className="detail-thumbnail-image"
                  fallbackIcon="🖼️"
                />
              </div>
            )}
            
            <h1>{job.title}</h1>
            <div className="job-meta">
              <span>{job.department}</span>
              <span>{job.location}</span>
              <span>公開日: {new Date(job.publishedAt).toLocaleDateString('ja-JP')}</span>
            </div>
            
            <div className="job-card">
              <div className="job-summary">{job.summary}</div>
              
              {job.contentCss && <style>{job.contentCss}</style>}
              
              {job.contentHtml && (
                <div 
                  className="job-content"
                  dangerouslySetInnerHTML={{ __html: job.contentHtml }}
                />
              )}
            </div>

            {/* お問い合わせフォーム */}
            <div className="inquiry-section">
              <InquiryForm 
                jobId={job.id}
                jobTitle={job.title}
              />
            </div>
          </div>
        </div>
      </main>
      
      <Footer 
        companyName={companyName}
        siteUrl={siteContent?.siteUrl}
        snsLinks={snsLinks}
        logoUrl={siteContent?.logoUrl}
      />
    </>
  );
}

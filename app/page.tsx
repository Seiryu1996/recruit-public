import Link from 'next/link';
import { fetchJobs, fetchSiteContent, fetchSocialLinks, fetchSlideshow } from '../lib/admin-api';
import Logo from './components/Logo';
import Footer from './components/Footer';
import Slideshow from './components/Slideshow';
import SafeThumbnail from './components/SafeThumbnail';

export const dynamic = 'force-dynamic';

export default async function CareersPage() {
  const [jobs, siteContent, snsLinks, slideshowImages] = await Promise.all([
    fetchJobs(),
    fetchSiteContent(),
    fetchSocialLinks(),
    fetchSlideshow()
  ]);

  const companyName = siteContent?.companyName || 'モーゲンテック';
  const headerText = siteContent?.headerText || `${companyName}の採用情報`;
  const description = siteContent?.description || '私たちと一緒に働きませんか？';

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
          {slideshowImages.length > 0 && (
            <div className="slideshow-section">
              <Slideshow images={slideshowImages} />
            </div>
          )}
          
          <div className="hero-section">
            <h1>{headerText}</h1>
            <p className="subtitle">{description}</p>
          </div>

          {jobs.length === 0 ? (
            <div className="error-box">
              <div className="error-icon">🤖</div>
              <h3>求人情報がありません</h3>
              <p>現在公開中の求人がありません。後ほど再度ご確認ください。</p>
            </div>
          ) : (
            <div className="job-grid">
              {jobs.map((job, index) => (
                <article key={job.id} className="job-card" style={{ animationDelay: `${index * 0.1}s` }}>
                  <div className="job-thumbnail">
                    <SafeThumbnail
                      thumbnail={job.thumbnail || ''}
                      alt={job.title}
                      width={300}
                      height={200}
                      className="thumbnail-image"
                      fallbackIcon="💼"
                    />
                  </div>
                  <div className="job-card-content">
                    <h3>{job.title}</h3>
                    <div className="job-summary">{job.summary}</div>
                    <div className="job-meta">
                      <span className="department">🏢 {job.department}</span>
                      <span className="location">📍 {job.location}</span>
                      <span className="date">📅 {new Date(job.publishedAt).toLocaleDateString('ja-JP')}</span>
                    </div>
                    <Link href={`/jobs/${job.id}`} className="job-link">
                      <span>詳細を見る</span>
                      <span className="arrow">🚀</span>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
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

import Link from 'next/link';
import Logo from './Logo';
import { SnsLink } from '../../lib/admin-api';

const SOCIAL_ICONS: Record<string, string> = {
  instagram: '📸',
  twitter: '🐦',
  x: '🐦',
  facebook: '👥',
  youtube: '📺',
  linkedin: '💼',
  github: '💻',
  tiktok: '🎵',
  discord: '🎮',
  telegram: '✈️',
  line: '💬',
  website: '🌐',
  lab: '🔬'
};

function getSocialIcon(platform: string): string {
  return SOCIAL_ICONS[platform.toLowerCase()] ?? '🔗';
}

interface FooterProps {
  companyName?: string;
  siteUrl?: string;
  snsLinks?: SnsLink[];
  logoUrl?: string;
}

export default function Footer({ 
  companyName = 'モーゲンテック',
  siteUrl = 'https://www.morgentech.net',
  snsLinks = [],
  logoUrl
}: FooterProps) {
  const currentYear = new Date().getFullYear();

  // フォールバック用のデフォルトSNSリンク
  const defaultSnsLinks: SnsLink[] = [
    {
      id: 0,
      name: 'Instagram',
      url: 'https://www.instagram.com/yoshii_pop/?hl=ja',
      platform: 'INSTAGRAM',
      category: 'FOOTER',
      isActive: true,
      sortOrder: 1,
      icon: 'instagram',
      description: 'Instagram'
    },
    {
      id: 1,
      name: 'X (Twitter)',
      url: 'https://twitter.com/CBR99033200',
      platform: 'TWITTER',
      category: 'FOOTER',
      isActive: true,
      sortOrder: 2,
      icon: 'twitter',
      description: 'Twitter'
    }
  ];

  // カテゴリ別にリンクを分類
  const footerSnsLinks = snsLinks.filter(link => link.category === 'FOOTER');
  const websiteLinks = snsLinks.filter(link => link.category === 'WEBSITE');
  const contactLinks = snsLinks.filter(link => link.category === 'CONTACT');
  
  // 管理サイトからのデータがない場合はデフォルトを使用
  const displaySnsLinks = footerSnsLinks.length > 0 ? footerSnsLinks : defaultSnsLinks;
  
  // ヨッシーラボのリンクが存在するかチェック
  const yossylabLink = websiteLinks.find(link => link.name === 'ヨッシーラボ');

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-content">
          <div className="footer-section">
            <Logo width={40} height={40} showText={false} logoUrl={logoUrl} companyName={companyName} />
            <div className="footer-company-info">
              <h3 className="footer-company-name">{companyName}</h3>
              <p className="footer-tagline">妄想が社会を変える</p>
            </div>
          </div>
          
          <div className="footer-section">
            <h4 className="footer-heading">リンク</h4>
            <ul className="footer-links">
              <li>
                <Link href="/" className="footer-link">
                  採用情報
                </Link>
              </li>
              <li>
                <a 
                  href={siteUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="footer-link external-link"
                >
                  公式サイト
                  <span className="external-icon">🔗</span>
                </a>
              </li>
              {yossylabLink && (
                <li>
                  <a 
                    href={yossylabLink.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="footer-link external-link"
                  >
                    {yossylabLink.name}
                    <span className="external-icon">🎮</span>
                  </a>
                </li>
              )}
            </ul>
          </div>

          <div className="footer-section">
            <h4 className="footer-heading">SNS</h4>
            <div className="social-links">
              {displaySnsLinks.map((link, index) => (
                <a 
                  key={index}
                  href={link.url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="social-link"
                  aria-label={link.name || link.platform}
                >
                  {getSocialIcon(link.icon)}
                </a>
              ))}
            </div>
          </div>

          {contactLinks.length > 0 && (
            <div className="footer-section">
              <h4 className="footer-heading">お問い合わせ</h4>
              <ul className="footer-links">
                {contactLinks.map((link, index) => (
                  <li key={index}>
                    <a 
                      href={link.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="footer-link external-link"
                    >
                      {link.name}
                      <span className="external-icon">{getSocialIcon(link.platform.toLowerCase())}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        
        <div className="footer-bottom">
          <div className="footer-divider"></div>
          <p className="footer-copyright">
            © {currentYear} {companyName}. All rights reserved.
          </p>
          <p className="footer-note">
            このサイトは採用情報専用サイトです。
          </p>
        </div>
      </div>
    </footer>
  );
}

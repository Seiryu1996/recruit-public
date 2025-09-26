import Image from 'next/image';
import Link from 'next/link';

interface LogoProps {
  className?: string;
  width?: number;
  height?: number;
  showText?: boolean;
  logoUrl?: string;
  companyName?: string;
}

export default function Logo({ 
  className = '',
  width = 60,
  height = 60,
  showText = true,
  logoUrl,
  companyName = 'モーゲンテック'
}: LogoProps) {
  const imageSrc = logoUrl || '/morgentech_logo.png';
  
  return (
    <Link href="/" className={`logo-container ${className}`}>
      <div className="logo-wrapper">
        <Image
          src={imageSrc}
          alt={companyName}
          width={width}
          height={height}
          className="logo-image"
          priority
        />
        {showText && (
          <span className="logo-text">
            {companyName}
          </span>
        )}
      </div>
    </Link>
  );
}
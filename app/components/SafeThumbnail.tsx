'use client';

import { useState } from 'react';
import Image from 'next/image';

interface SafeThumbnailProps {
  thumbnail: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
  fallbackIcon?: string;
  onError?: () => void;
}

export default function SafeThumbnail({
  thumbnail,
  alt,
  width,
  height,
  className = '',
  fallbackIcon = '💼',
  onError
}: SafeThumbnailProps) {
  const [hasError, setHasError] = useState(false);

  // Check if thumbnail data is valid
  const isValidThumbnail = thumbnail && thumbnail.trim() && thumbnail.length > 0;

  const handleError = () => {
    console.warn(`Failed to load thumbnail: ${alt}`, {
      thumbnailLength: thumbnail.length,
      thumbnailPreview: thumbnail.substring(0, 50) + '...'
    });
    setHasError(true);
    onError?.();
  };

  if (!isValidThumbnail || hasError) {
    return (
      <div className="job-icon" style={{
        fontSize: width > 400 ? '4rem' : '3rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: `${height}px`,
        background: 'rgba(255, 215, 0, 0.1)',
        borderRadius: '15px'
      }}>
        {fallbackIcon}
      </div>
    );
  }

  // Determine the correct src format
  const getSrc = () => {
    // If thumbnail already starts with data:, use it as is
    if (thumbnail.startsWith('data:')) {
      return thumbnail;
    }
    // Otherwise, assume it's base64 data and add the prefix
    return `data:image/jpeg;base64,${thumbnail}`;
  };

  return (
    <Image
      src={getSrc()}
      alt={alt}
      width={width}
      height={height}
      className={className}
      onError={handleError}
    />
  );
}

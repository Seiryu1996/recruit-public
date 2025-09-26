'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { SlideshowImage } from '../../lib/admin-api';

interface SlideshowProps {
  images: SlideshowImage[];
}

export default function Slideshow({ images }: SlideshowProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (images.length === 0) return;

    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => 
        prevIndex === images.length - 1 ? 0 : prevIndex + 1
      );
    }, 5000);

    return () => clearInterval(interval);
  }, [images.length]);

  if (images.length === 0) {
    return null;
  }

  const goToPrevious = () => {
    setCurrentIndex(currentIndex === 0 ? images.length - 1 : currentIndex - 1);
  };

  const goToNext = () => {
    setCurrentIndex(currentIndex === images.length - 1 ? 0 : currentIndex + 1);
  };

  return (
    <div className="slideshow-container">
      <div className="slideshow-wrapper">
        {images.map((image, index) => (
          <div
            key={image.id}
            className={`slide ${index === currentIndex ? 'active' : ''}`}
          >
            <Image
              src={`data:${image.mimeType};base64,${image.imageData}`}
              alt={image.title}
              fill
              className="slide-image"
              priority={index === 0}
            />
            <div className="slide-content">
              <h3 className="slide-title">{image.title}</h3>
              <p className="slide-description">{image.description}</p>
            </div>
          </div>
        ))}
        
        {images.length > 1 && (
          <>
            <button 
              className="slide-nav prev" 
              onClick={goToPrevious}
              aria-label="前のスライド"
            >
              ‹
            </button>
            <button 
              className="slide-nav next" 
              onClick={goToNext}
              aria-label="次のスライド"
            >
              ›
            </button>
            
            <div className="slide-indicators">
              {images.map((_, index) => (
                <button
                  key={index}
                  className={`indicator ${index === currentIndex ? 'active' : ''}`}
                  onClick={() => setCurrentIndex(index)}
                  aria-label={`スライド ${index + 1} を表示`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

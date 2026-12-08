import React, { useState, useEffect } from 'react';
import { Armchair } from 'lucide-react';
import { StudioFurnitureGraphic } from './StudioFurnitureGraphic';

interface SafeImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src?: string;
  alt: string;
  fallbackLabel?: string;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = '',
  fallbackLabel,
  ...rest
}) => {
  const [hasError, setHasError] = useState(!src);

  useEffect(() => {
    setHasError(!src);
  }, [src]);

  if (src && src.startsWith('studio://')) {
    return (
      <StudioFurnitureGraphic
        variant={src.replace('studio://', '')}
        alt={alt}
        className={className}
      />
    );
  }

  if (hasError || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F0EEEB] to-[#E4DFD7] text-[#6B5E52] p-4 text-center ${className}`}
      >
        <Armchair className="w-8 h-8 mb-2 opacity-60" />
        <span className="text-xs font-medium line-clamp-2 max-w-[18ch]">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
      {...rest}
    />
  );
};

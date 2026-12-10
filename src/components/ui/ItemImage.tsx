import { useState } from 'react';
import { ImageOff } from 'lucide-react';

interface ItemImageProps {
  src: string;
  alt: string;
  className?: string;
}

export function ItemImage({ src, alt, className = '' }: ItemImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#18181D] text-zinc-500 ${className}`}
      >
        <ImageOff className="h-6 w-6" />
        <span className="mt-1 text-[11px] font-medium">No preview</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}

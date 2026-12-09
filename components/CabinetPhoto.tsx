'use client';
import { useState } from 'react';
type CabinetPhotoProps = {
  src?: string; alt: string; className?: string; fallback?: string;
  width?: number; height?: number;
};
export default function CabinetPhoto({src,alt,className='h-full w-full object-cover',fallback='Photo coming soon',width=600,height=420}: CabinetPhotoProps) {
  const [failed,setFailed]=useState(false);
  if (!src || failed) return <div role="img" aria-label={alt+' — photo pending'} className="h-full w-full flex items-center justify-center text-center text-sm text-gray-500 px-4 bg-gray-100">{fallback}</div>;
  return <img src={src} alt={alt} width={width} height={height} loading="lazy" decoding="async" className={className} onError={() => setFailed(true)} />;
}

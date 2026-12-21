'use client';
import { useState } from 'react';
import { thumb } from '@/lib/links';

export default function ProductGallery({ images, name }) {
  const [i, setI] = useState(0);
  if (!images.length) return <div className="prod-gallery"><div className="prod-main prod-ph">{name}</div></div>;
  return (
    <div className="prod-gallery">
      <div className="prod-main"><img src={images[i]} alt={name} decoding="async" /></div>
      {images.length > 1 && (
        <div className="prod-thumbs">
          {images.map((src, k) => (
            <button key={src} type="button" className={k === i ? 'on' : ''} onClick={() => setI(k)} aria-label={`صورة ${k + 1}`}><img src={thumb(src)} alt="" loading="lazy" /></button>
          ))}
        </div>
      )}
    </div>
  );
}

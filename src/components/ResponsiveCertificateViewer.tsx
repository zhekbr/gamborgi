'use client';

import React, { useRef, useState, useEffect } from 'react';
import { Certificate, BrandSettings } from '@/lib/types';
import { CertificateDocument } from '@/components/CertificateDocument';

interface Props {
  certificate: Certificate;
  brandSettings: BrandSettings;
  id: string;
}

export const ResponsiveCertificateViewer: React.FC<Props> = ({ certificate, brandSettings, id }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number>(1);

  useEffect(() => {
    const updateScale = () => {
      if (containerRef.current) {
        const availableWidth = containerRef.current.clientWidth;
        // 1000px is the exact A4 landscape width of CertificateDocument
        const newScale = Math.min(1, availableWidth / 1000);
        setScale(newScale > 0 ? newScale : 1);
      }
    };

    updateScale();
    window.addEventListener('resize', updateScale);
    
    const resizeObserver = new ResizeObserver(() => {
      updateScale();
    });
    
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    return () => {
      window.removeEventListener('resize', updateScale);
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <div ref={containerRef} className="w-full flex justify-center items-center overflow-hidden py-1">
      <div 
        style={{ 
          width: `${1000 * scale}px`,
          height: `${707 * scale}px`,
          position: 'relative'
        }}
        className="transition-all duration-150 rounded-xl overflow-hidden border border-slate-200/80 shadow-md bg-white shrink-0"
      >
        <div
          style={{
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
            width: '1000px',
            height: '707px',
            position: 'absolute',
            top: 0,
            left: 0
          }}
        >
          <CertificateDocument
            certificate={certificate}
            brandSettings={brandSettings}
            id={id}
          />
        </div>
      </div>
    </div>
  );
};

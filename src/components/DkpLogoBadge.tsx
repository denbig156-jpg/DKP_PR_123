import React, { useState } from 'react';

export const DKP_LOGO_SRC = '/assets/aistudio/1796950586814_0a0b2ae6.jpg';

interface DkpLogoBadgeProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const DkpLogoBadge: React.FC<DkpLogoBadgeProps> = ({ size = 'md', className = '' }) => {
  const [imgError, setImgError] = useState(false);

  const dims =
    size === 'sm'
      ? 'w-9 h-9 rounded-xl'
      : size === 'lg'
      ? 'w-16 h-16 rounded-2xl'
      : 'w-11 h-11 rounded-xl';

  if (imgError) {
    return (
      <div
        className={`${dims} bg-gradient-to-br from-[#2b3038] to-[#121418] border border-[#d4af37]/80 flex flex-col items-center justify-center text-[#e6c45c] font-display font-extrabold leading-none shadow-sm shrink-0 ${className}`}
      >
        <span className="text-[11px] tracking-wider">DKP</span>
      </div>
    );
  }

  return (
    <img
      src={DKP_LOGO_SRC}
      alt="DKP Android Logo"
      referrerPolicy="no-referrer"
      onError={() => setImgError(true)}
      className={`${dims} object-cover border border-[#d4af37]/70 shadow-sm shrink-0 bg-[#181b20] ${className}`}
    />
  );
};

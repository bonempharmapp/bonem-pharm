import React from 'react';

interface LogoProps {
  variant?: 'full' | 'icon' | 'compact';
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export const Logo: React.FC<LogoProps> = ({ variant = 'full', className = '', size = 'md' }) => {
  const sizeClasses = {
    sm: 'h-7',
    md: 'h-10',
    lg: 'h-14',
    xl: 'h-20',
  };

  if (variant === 'icon') {
    return (
      <div className={`inline-flex items-center justify-center ${className}`}>
        <svg
          className={`${sizeClasses[size]} aspect-square`}
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Bowl of Hygieia & B Monogram Symbol in Official #00A651 Green */}
          <rect width="100" height="100" rx="24" fill="#00A651" fillOpacity="0.1" />
          <g transform="translate(10, 5) scale(0.8)">
            <path
              d="M 42 18 C 32 6, 68 0, 68 18 C 68 32, 50 35, 50 46 L 50 72 C 50 72, 85 72, 85 48 C 85 28, 68 28, 68 28"
              stroke="#00A651"
              strokeWidth="9"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            <path d="M 32 46 L 68 46 C 68 58, 59 63, 50 63 C 41 63, 32 58, 32 46 Z" fill="#00A651" />
            <path d="M 50 63 L 50 86 M 32 86 L 82 86" stroke="#00A651" strokeWidth="9" strokeLinecap="round" />
          </g>
        </svg>
      </div>
    );
  }

  if (variant === 'compact') {
    return (
      <div className={`inline-flex items-center gap-2.5 ${className}`}>
        <div className="w-8 h-8 rounded-xl bg-[#00A651]/10 flex items-center justify-center p-1 text-[#00A651]">
          <svg viewBox="0 0 100 100" fill="none" className="w-full h-full">
            <path
              d="M 42 18 C 32 6, 68 0, 68 18 C 68 32, 50 35, 50 46 L 50 72 C 50 72, 85 72, 85 48 C 85 28, 68 28, 68 28"
              stroke="#00A651"
              strokeWidth="10"
              strokeLinecap="round"
              fill="none"
            />
            <path d="M 32 46 L 68 46 C 68 58, 59 63, 50 63 C 41 63, 32 58, 32 46 Z" fill="#00A651" />
            <path d="M 50 63 L 50 86 M 32 86 L 82 86" stroke="#00A651" strokeWidth="10" strokeLinecap="round" />
          </svg>
        </div>
        <div className="flex flex-col leading-none">
          <span className="font-black text-slate-900 tracking-wider text-base">BONEM</span>
          <span className="font-bold text-[#00A651] tracking-[0.2em] text-[10px]">PHARM</span>
        </div>
      </div>
    );
  }

  // Full Wordmark Logo
  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      <div className="relative flex items-center justify-center">
        <svg
          className={`${sizeClasses[size]} aspect-square`}
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect width="100" height="100" rx="22" fill="#00A651" fillOpacity="0.1" />
          <g transform="translate(10, 5) scale(0.8)">
            <path
              d="M 42 18 C 32 6, 68 0, 68 18 C 68 32, 50 35, 50 46 L 50 72 C 50 72, 85 72, 85 48 C 85 28, 68 28, 68 28"
              stroke="#00A651"
              strokeWidth="9"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            <path d="M 32 46 L 68 46 C 68 58, 59 63, 50 63 C 41 63, 32 58, 32 46 Z" fill="#00A651" />
            <path d="M 50 63 L 50 86 M 32 86 L 82 86" stroke="#00A651" strokeWidth="9" strokeLinecap="round" />
          </g>
        </svg>
      </div>
      <div className="flex flex-col">
        <span className="font-black text-slate-900 tracking-[0.08em] text-lg sm:text-xl leading-none">
          BONEM
        </span>
        <span className="font-bold text-[#00A651] tracking-[0.25em] text-[11px] sm:text-[12px] mt-1">
          PHARM
        </span>
      </div>
    </div>
  );
};

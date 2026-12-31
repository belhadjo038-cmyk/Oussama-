import { useState } from 'react';
import { BookOpen } from 'lucide-react';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function SafeImage({ src, alt, className = '', fallbackLabel }: SafeImageProps) {
  const [errored, setErrored] = useState(false);

  if (!src || errored) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-1.5 bg-gradient-to-br from-light-surface-variant to-light-surface-container dark:from-dark-surface-variant dark:to-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant ${className}`}
      >
        <BookOpen className="w-6 h-6 opacity-70" aria-hidden="true" />
        {fallbackLabel && (
          <span className="text-xs font-medium px-2 text-center truncate max-w-full">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setErrored(true)}
      className={className}
    />
  );
}

export function LondonIllustration({ className = '' }: { className?: string }) {
  return (
    <div
      role="img"
      aria-label="Illustration of London skyline with Big Ben, Thames bridge, and a classic red bus"
      className={`relative overflow-hidden bg-gradient-to-b from-[#DCEAE4] via-[#ECF2EF] to-[#F6F1E7] dark:from-[#162723] dark:via-[#1B2B28] dark:to-[#1F2422] ${className}`}
    >
      <svg
        viewBox="0 0 800 340"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full object-cover"
        preserveAspectRatio="xMidYMid slice"
      >
        {/* Warm Morning Sun */}
        <circle cx="620" cy="88" r="46" fill="#D97706" fillOpacity="0.22" />
        <circle cx="620" cy="88" r="28" fill="#D97706" fillOpacity="0.32" />

        {/* Subtle Clouds */}
        <path
          d="M110 86C110 75 119 67 130 67C133 56 144 48 157 48C172 48 184 59 186 73C196 73 204 80 204 89C204 98 197 104 188 104H128C118 104 110 96 110 86Z"
          fill="currentColor"
          className="text-white/70 dark:text-white/10"
        />
        <path
          d="M360 66C360 58 366 52 374 52C377 44 385 38 394 38C405 38 414 46 415 56C422 57 427 62 427 69C427 75 422 80 415 80H372C365 80 360 74 360 66Z"
          fill="currentColor"
          className="text-white/60 dark:text-white/10"
        />

        {/* Distant City Silhouette */}
        <path
          d="M0 245V188H46V165H92V202H134V142H184V195H238V172H290V212H360V162H412V198H490V176H548V210H640V166H710V194H800V245H0Z"
          fill="#005D42"
          fillOpacity="0.14"
        />

        {/* Houses of Parliament */}
        <rect x="190" y="196" width="210" height="58" rx="2" fill="#2A4A40" fillOpacity="0.88" />
        <rect x="206" y="210" width="10" height="24" rx="2" fill="#9FFDD3" fillOpacity="0.45" />
        <rect x="228" y="210" width="10" height="24" rx="2" fill="#9FFDD3" fillOpacity="0.45" />
        <rect x="250" y="210" width="10" height="24" rx="2" fill="#9FFDD3" fillOpacity="0.45" />
        <rect x="272" y="210" width="10" height="24" rx="2" fill="#9FFDD3" fillOpacity="0.45" />
        <rect x="294" y="210" width="10" height="24" rx="2" fill="#9FFDD3" fillOpacity="0.45" />
        <rect x="316" y="210" width="10" height="24" rx="2" fill="#9FFDD3" fillOpacity="0.45" />
        <rect x="338" y="210" width="10" height="24" rx="2" fill="#9FFDD3" fillOpacity="0.45" />

        {/* Big Ben Clock Tower */}
        <rect x="364" y="96" width="44" height="158" fill="#005D42" />
        <rect x="358" y="92" width="56" height="8" rx="1" fill="#047857" />
        <polygon points="364,92 386,32 408,92" fill="#004430" />
        <line x1="386" y1="32" x2="386" y2="18" stroke="#D97706" strokeWidth="3" strokeLinecap="round" />
        {/* Clock Face */}
        <circle cx="386" cy="126" r="14" fill="#F7F9FB" stroke="#D97706" strokeWidth="2.5" />
        <line x1="386" y1="126" x2="386" y2="117" stroke="#191C1E" strokeWidth="2" strokeLinecap="round" />
        <line x1="386" y1="126" x2="393" y2="128" stroke="#191C1E" strokeWidth="2" strokeLinecap="round" />

        {/* London Eye Distant */}
        <circle cx="628" cy="196" r="64" stroke="#005D42" strokeOpacity="0.35" strokeWidth="4" />
        <circle cx="628" cy="196" r="54" stroke="#005D42" strokeOpacity="0.22" strokeWidth="1.5" strokeDasharray="6 8" />
        <line x1="628" y1="196" x2="594" y2="254" stroke="#005D42" strokeOpacity="0.4" strokeWidth="4" />
        <line x1="628" y1="196" x2="662" y2="254" stroke="#005D42" strokeOpacity="0.4" strokeWidth="4" />

        {/* Westminster Bridge */}
        <rect x="0" y="246" width="800" height="16" fill="#005D42" fillOpacity="0.92" />
        <path d="M0 262H800V340H0V262Z" fill="#0B3B2E" fillOpacity="0.16" />
        {/* Bridge Arches */}
        <path d="M35 288C35 268 75 268 75 288H35Z" fill="#0B3B2E" fillOpacity="0.1" />
        <path d="M135 288C135 268 175 268 175 288H135Z" fill="#0B3B2E" fillOpacity="0.1" />
        <path d="M235 288C235 268 275 268 275 288H235Z" fill="#0B3B2E" fillOpacity="0.1" />

        {/* River Thames Reflections */}
        <rect x="60" y="294" width="120" height="4" rx="2" fill="#005D42" fillOpacity="0.2" />
        <rect x="330" y="302" width="160" height="4" rx="2" fill="#005D42" fillOpacity="0.18" />
        <rect x="570" y="292" width="140" height="4" rx="2" fill="#D97706" fillOpacity="0.25" />

        {/* Classic Red London Double-Decker Bus */}
        <g transform="translate(465, 206)">
          <rect x="0" y="0" width="96" height="40" rx="6" fill="#BA0035" />
          <rect x="6" y="6" width="16" height="11" rx="2" fill="#F7F9FB" fillOpacity="0.9" />
          <rect x="26" y="6" width="16" height="11" rx="2" fill="#F7F9FB" fillOpacity="0.9" />
          <rect x="46" y="6" width="16" height="11" rx="2" fill="#F7F9FB" fillOpacity="0.9" />
          <rect x="66" y="6" width="22" height="11" rx="2" fill="#F7F9FB" fillOpacity="0.9" />
          <rect x="6" y="22" width="20" height="11" rx="2" fill="#F7F9FB" fillOpacity="0.82" />
          <rect x="30" y="22" width="20" height="11" rx="2" fill="#F7F9FB" fillOpacity="0.82" />
          <rect x="54" y="22" width="20" height="11" rx="2" fill="#F7F9FB" fillOpacity="0.82" />
          <rect x="0" y="19" width="96" height="2" fill="#FFE4E0" fillOpacity="0.65" />
          <circle cx="20" cy="40" r="7" fill="#191C1E" />
          <circle cx="20" cy="40" r="3" fill="#ECEEF0" />
          <circle cx="76" cy="40" r="7" fill="#191C1E" />
          <circle cx="76" cy="40" r="3" fill="#ECEEF0" />
        </g>

        {/* Commuter Train Track Hint Left */}
        <rect x="56" y="230" width="92" height="16" rx="4" fill="#047857" />
        <rect x="64" y="234" width="14" height="6" rx="1" fill="#9FFDD3" />
        <rect x="84" y="234" width="14" height="6" rx="1" fill="#9FFDD3" />
        <rect x="104" y="234" width="14" height="6" rx="1" fill="#9FFDD3" />
        <rect x="124" y="234" width="14" height="6" rx="1" fill="#9FFDD3" />
      </svg>
    </div>
  );
}

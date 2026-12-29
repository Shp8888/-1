import type { MascotId } from '../types/madarek';

export type MascotMood = 'happy' | 'thinking' | 'encouraging' | 'celebrating' | 'calm';

export interface MascotInfo {
  id: MascotId;
  name: string;
  role: string;
  starsRequired: number;
}

export const MASCOTS: MascotInfo[] = [
  { id: 'shams', name: 'شمس', role: 'رفيقة الإشراق والقصص', starsRequired: 0 },
  { id: 'noor', name: 'نور', role: 'صديقة الطبيعة والاكتشاف', starsRequired: 0 },
  { id: 'najm', name: 'نجم', role: 'مستكشف الأرقام والفضاء', starsRequired: 10 },
  { id: 'qamar', name: 'قمر', role: 'مرشدة الهدوء والتركيز', starsRequired: 20 },
];

interface MascotProps {
  id?: MascotId;
  mood?: MascotMood;
  size?: number;
  className?: string;
}

export function Mascot({ id = 'shams', mood = 'happy', size = 72, className = '' }: MascotProps) {
  const renderEyes = (y: number, leftX: number, rightX: number, ink = '#1D3557') => {
    if (mood === 'celebrating' || mood === 'happy') {
      return (
        <>
          <path d={`M${leftX - 6} ${y + 2} Q${leftX} ${y - 6} ${leftX + 6} ${y + 2}`} stroke={ink} strokeWidth="3.2" strokeLinecap="round" fill="none" />
          <path d={`M${rightX - 6} ${y + 2} Q${rightX} ${y - 6} ${rightX + 6} ${y + 2}`} stroke={ink} strokeWidth="3.2" strokeLinecap="round" fill="none" />
        </>
      );
    }
    if (mood === 'calm') {
      return (
        <>
          <path d={`M${leftX - 6} ${y} Q${leftX} ${y + 4} ${leftX + 6} ${y}`} stroke={ink} strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d={`M${rightX - 6} ${y} Q${rightX} ${y + 4} ${rightX + 6} ${y}`} stroke={ink} strokeWidth="3" strokeLinecap="round" fill="none" />
        </>
      );
    }
    if (mood === 'thinking') {
      return (
        <>
          <circle cx={leftX} cy={y} r="3.8" fill={ink} />
          <circle cx={rightX} cy={y - 1} r="3.8" fill={ink} />
          <path d={`M${rightX - 6} ${y - 10} Q${rightX} ${y - 14} ${rightX + 6} ${y - 11}`} stroke={ink} strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </>
      );
    }
    return (
      <>
        <circle cx={leftX} cy={y} r="4" fill={ink} />
        <circle cx={rightX} cy={y} r="4" fill={ink} />
        <circle cx={leftX + 1.4} cy={y - 1.4} r="1.4" fill="#FFFFFF" />
        <circle cx={rightX + 1.4} cy={y - 1.4} r="1.4" fill="#FFFFFF" />
      </>
    );
  };

  const renderMouth = (cx: number, y: number, ink = '#1D3557') => {
    if (mood === 'celebrating') {
      return <path d={`M${cx - 9} ${y} Q${cx} ${y + 12} ${cx + 9} ${y} Z`} fill="#E76F51" stroke={ink} strokeWidth="2.2" strokeLinejoin="round" />;
    }
    if (mood === 'thinking') {
      return <path d={`M${cx - 6} ${y + 2} Q${cx} ${y - 1} ${cx + 6} ${y + 2}`} stroke={ink} strokeWidth="2.8" strokeLinecap="round" fill="none" />;
    }
    return <path d={`M${cx - 8} ${y} Q${cx} ${y + 8} ${cx + 8} ${y}`} stroke={ink} strokeWidth="3" strokeLinecap="round" fill="none" />;
  };

  if (id === 'noor') {
    return (
      <svg width={size} height={size} viewBox="0 0 100 100" className={className} role="img" aria-label="نور">
        {/* Soft leaf ears */}
        <ellipse cx="32" cy="24" rx="11" ry="18" transform="rotate(-24 32 24)" fill="#5E9E6E" />
        <ellipse cx="68" cy="24" rx="11" ry="18" transform="rotate(24 68 24)" fill="#78B87E" />
        {/* Round sprout body */}
        <circle cx="50" cy="57" r="32" fill="#89C98E" stroke="#5E9E6E" strokeWidth="3" />
        <ellipse cx="50" cy="64" rx="22" ry="18" fill="#E8F5E9" />
        <circle cx="30" cy="61" r="4.5" fill="#F4A28C" opacity="0.55" />
        <circle cx="70" cy="61" r="4.5" fill="#F4A28C" opacity="0.55" />
        {renderEyes(54, 39, 61)}
        {renderMouth(50, 63)}
      </svg>
    );
  }

  if (id === 'najm') {
    return (
      <svg width={size} height={size} viewBox="0 0 100 100" className={className} role="img" aria-label="نجم">
        {/* Friendly rounded star */}
        <path
          d="M50 10 L61.5 34 L88 37.5 L68.5 56 L73.5 82.5 L50 69.5 L26.5 82.5 L31.5 56 L12 37.5 L38.5 34 Z"
          fill="#F9C74F"
          stroke="#E09F24"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <circle cx="34" cy="57" r="4" fill="#F28482" opacity="0.5" />
        <circle cx="66" cy="57" r="4" fill="#F28482" opacity="0.5" />
        {renderEyes(50, 40, 60)}
        {renderMouth(50, 58)}
      </svg>
    );
  }

  if (id === 'qamar') {
    return (
      <svg width={size} height={size} viewBox="0 0 100 100" className={className} role="img" aria-label="قمر">
        {/* Soft cloud cushion */}
        <circle cx="50" cy="54" r="30" fill="#DCEAF4" stroke="#8FB8D6" strokeWidth="3" />
        <circle cx="28" cy="62" r="17" fill="#DCEAF4" />
        <circle cx="72" cy="62" r="17" fill="#DCEAF4" />
        <rect x="28" y="54" width="44" height="25" fill="#DCEAF4" />
        {/* Tiny crescent badge */}
        <path d="M50 12 A10 10 0 1 0 60 22 A7.5 7.5 0 1 1 50 12 Z" fill="#F9C74F" />
        <circle cx="31" cy="59" r="4.5" fill="#E8A4A4" opacity="0.45" />
        <circle cx="69" cy="59" r="4.5" fill="#E8A4A4" opacity="0.45" />
        {renderEyes(52, 40, 60)}
        {renderMouth(50, 61)}
      </svg>
    );
  }

  // Default: Shams (cheerful sun matching the Madarek logo!)
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={className} role="img" aria-label="شمس">
      {/* Gentle rays */}
      {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
        <line
          key={angle}
          x1="50"
          y1="10"
          x2="50"
          y2="19"
          stroke="#F4B942"
          strokeWidth="5"
          strokeLinecap="round"
          transform={`rotate(${angle} 50 50)`}
        />
      ))}
      <circle cx="50" cy="50" r="28" fill="#FFD166" stroke="#F4B942" strokeWidth="3" />
      <circle cx="34" cy="56" r="4.5" fill="#F28482" opacity="0.5" />
      <circle cx="66" cy="56" r="4.5" fill="#F28482" opacity="0.5" />
      {renderEyes(48, 40, 60)}
      {renderMouth(50, 56)}
    </svg>
  );
}

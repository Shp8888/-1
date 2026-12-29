interface ShapeSvgProps {
  shapeId: string;
  size?: number;
  fill?: string;
  stroke?: string;
  className?: string;
}

export function ShapeSvg({
  shapeId,
  size = 84,
  fill = '#5E7F69',
  stroke = '#1D3557',
  className = '',
}: ShapeSvgProps) {
  const strokeWidth = 3.5;

  switch (shapeId) {
    case 'circle':
      return (
        <svg width={size} height={size} viewBox="0 0 100 100" className={className}>
          <circle cx="50" cy="50" r="38" fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
        </svg>
      );
    case 'square':
      return (
        <svg width={size} height={size} viewBox="0 0 100 100" className={className}>
          <rect x="16" y="16" width="68" height="68" rx="8" fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
        </svg>
      );
    case 'triangle':
      return (
        <svg width={size} height={size} viewBox="0 0 100 100" className={className}>
          <polygon points="50,14 86,82 14,82" fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeLinejoin="round" />
        </svg>
      );
    case 'rectangle':
      return (
        <svg width={size} height={size} viewBox="0 0 100 100" className={className}>
          <rect x="10" y="26" width="80" height="48" rx="8" fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
        </svg>
      );
    case 'oval':
      return (
        <svg width={size} height={size} viewBox="0 0 100 100" className={className}>
          <ellipse cx="50" cy="50" rx="40" ry="26" fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
        </svg>
      );
    case 'star':
      return (
        <svg width={size} height={size} viewBox="0 0 100 100" className={className}>
          <polygon
            points="50,10 62,36 90,39 69,58 75,86 50,72 25,86 31,58 10,39 38,36"
            fill={fill}
            stroke={stroke}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'heart':
      return (
        <svg width={size} height={size} viewBox="0 0 100 100" className={className}>
          <path
            d="M50 84 C20 62 12 40 24 26 C34 15 46 21 50 31 C54 21 66 15 76 26 C88 40 80 62 50 84 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'diamond':
      return (
        <svg width={size} height={size} viewBox="0 0 100 100" className={className}>
          <polygon points="50,10 84,50 50,90 16,50" fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeLinejoin="round" />
        </svg>
      );
    case 'pentagon':
      return (
        <svg width={size} height={size} viewBox="0 0 100 100" className={className}>
          <polygon points="50,12 88,40 73,84 27,84 12,40" fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeLinejoin="round" />
        </svg>
      );
    case 'hexagon':
      return (
        <svg width={size} height={size} viewBox="0 0 100 100" className={className}>
          <polygon points="50,12 84,31 84,69 50,88 16,69 16,31" fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeLinejoin="round" />
        </svg>
      );
    default:
      return (
        <svg width={size} height={size} viewBox="0 0 100 100" className={className}>
          <circle cx="50" cy="50" r="35" fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
        </svg>
      );
  }
}

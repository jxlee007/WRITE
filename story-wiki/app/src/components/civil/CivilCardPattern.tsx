import { useId } from 'react';
import {
  Brain,
  Ghost,
  Crosshair,
  Atom,
  FileCode,
  Compass,
  Shield,
  Wrench,
  MessageSquare,
  Zap,
  Bot,
  Hammer,
  Flame,
  ShieldAlert,
  Eye,
  Cpu,
  Radio,
  Sparkles,
  Lock,
  type LucideIcon,
} from 'lucide-react';
import type { CivilIconKey } from '@/data/civil-system';

const ICON_MAP: Record<CivilIconKey, LucideIcon> = {
  Brain,
  Ghost,
  Crosshair,
  Atom,
  FileCode,
  Compass,
  Shield,
  Wrench,
  MessageSquare,
  Zap,
  Bot,
  Hammer,
  Flame,
  ShieldAlert,
  Eye,
  Cpu,
  Radio,
  Sparkles,
  Lock,
};

export function CivilCharacterIcon({
  iconName,
  className = 'h-8 w-8',
}: {
  iconName: CivilIconKey;
  className?: string;
}) {
  const Icon = ICON_MAP[iconName] || Cpu;
  return <Icon className={className} />;
}

interface CivilCardPatternProps {
  patternIndex: number;
}

/**
 * Renders the 12 signature geometric SVG card-backs ported from CIVIL-main
 * with unique scoped pattern IDs so cards never collide in the DOM.
 */
export function CivilCardPattern({ patternIndex }: CivilCardPatternProps) {
  const rawId = useId();
  const safeId = `civil-pat-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}-${patternIndex % 12}`;
  const stroke = 'hsl(180 100% 50% / 0.14)';

  const idx = ((patternIndex % 12) + 12) % 12;

  return (
    <div className="absolute inset-0 opacity-75 pointer-events-none">
      <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          {idx === 0 && (
            <pattern id={safeId} width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M10 10h20v20h-20z" fill="none" stroke={stroke} strokeWidth="1" />
              <circle cx="10" cy="10" r="2" fill={stroke} />
              <path d="M10 10 L 30 30" stroke={stroke} strokeWidth="1" />
            </pattern>
          )}
          {idx === 1 && (
            <pattern id={safeId} width="50" height="50" patternUnits="userSpaceOnUse">
              <path d="M0 50 L25 0 L50 50" fill="none" stroke={stroke} strokeWidth="1" />
              <path d="M0 0 L50 50" fill="none" stroke={stroke} strokeWidth="1" />
            </pattern>
          )}
          {idx === 2 && (
            <pattern id={safeId} width="40" height="70" patternUnits="userSpaceOnUse">
              <path
                d="M20 0 L40 10 V30 L20 40 L0 30 V10 Z"
                fill="none"
                stroke={stroke}
                strokeWidth="1"
              />
            </pattern>
          )}
          {idx === 3 && (
            <pattern id={safeId} width="60" height="60" patternUnits="userSpaceOnUse">
              <circle cx="30" cy="30" r="25" fill="none" stroke={stroke} strokeWidth="1" />
              <circle
                cx="30"
                cy="30"
                r="15"
                fill="none"
                stroke={stroke}
                strokeWidth="1"
                strokeDasharray="4 4"
              />
            </pattern>
          )}
          {idx === 4 && (
            <pattern id={safeId} width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M10 0 V20" stroke={stroke} strokeWidth="2" strokeDasharray="4 2" />
            </pattern>
          )}
          {idx === 5 && (
            <pattern id={safeId} width="100" height="100" patternUnits="userSpaceOnUse">
              <path d="M0 50 Q 25 25 50 50 T 100 50" fill="none" stroke={stroke} strokeWidth="1" />
              <path d="M0 25 Q 25 0 50 25 T 100 25" fill="none" stroke={stroke} strokeWidth="1" />
              <path d="M0 75 Q 25 50 50 75 T 100 75" fill="none" stroke={stroke} strokeWidth="1" />
            </pattern>
          )}
          {idx === 6 && (
            <pattern
              id={safeId}
              width="30"
              height="30"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)"
            >
              <rect width="30" height="30" fill="none" stroke={stroke} strokeWidth="1" />
              <rect x="10" y="10" width="10" height="10" fill={stroke} />
            </pattern>
          )}
          {idx === 7 && (
            <pattern id={safeId} width="40" height="40" patternUnits="userSpaceOnUse">
              <circle cx="5" cy="5" r="2" fill={stroke} />
              <circle cx="35" cy="35" r="2" fill={stroke} />
              <path d="M5 5 L 35 35" stroke={stroke} strokeWidth="0.6" />
              <path d="M35 5 L 5 35" stroke={stroke} strokeWidth="0.6" />
            </pattern>
          )}
          {idx === 8 && (
            <pattern id={safeId} width="20" height="20" patternUnits="userSpaceOnUse">
              <circle cx="10" cy="10" r="8" fill="none" stroke={stroke} strokeWidth="0.6" />
              <circle cx="10" cy="10" r="4" fill="none" stroke={stroke} strokeWidth="0.6" />
            </pattern>
          )}
          {idx === 9 && (
            <pattern id={safeId} width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M0 20 L10 0 L20 20" fill="none" stroke={stroke} strokeWidth="1" />
            </pattern>
          )}
          {idx === 10 && (
            <pattern id={safeId} width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M20 0 V40 M0 20 H40" stroke={stroke} strokeWidth="0.6" />
              <rect x="15" y="15" width="10" height="10" fill="none" stroke={stroke} />
            </pattern>
          )}
          {idx === 11 && (
            <pattern id={safeId} width="20" height="20" patternUnits="userSpaceOnUse">
              <rect x="2" y="2" width="16" height="16" fill="none" stroke={stroke} strokeWidth="1.5" />
            </pattern>
          )}
        </defs>
        <rect width="100%" height="100%" fill={`url(#${safeId})`} />
      </svg>
    </div>
  );
}

import React from 'react';
import {
  AlertTriangle,
  BookOpen,
  Bot,
  Camera,
  Cat,
  Clapperboard,
  Compass,
  Crosshair,
  Crown,
  Eye,
  Film,
  Fingerprint,
  Flame,
  Gamepad2,
  Ghost,
  Headphones,
  Heart,
  Hourglass,
  Laugh,
  Moon,
  Music,
  Popcorn,
  Rocket,
  Search,
  Shield,
  Skull,
  Smile,
  Sparkles,
  Swords,
  Target,
  Ticket,
  Trophy,
  Tv,
  Users,
  Video,
  Wand2,
  Zap,
  type LucideIcon,
} from 'lucide-react';

const ICON_MAP: Record<string, LucideIcon> = {
  film: Film,
  clapperboard: Clapperboard,
  tv: Tv,
  video: Video,
  ticket: Ticket,
  popcorn: Popcorn,
  camera: Camera,
  swords: Swords,
  flame: Flame,
  fire: Flame,
  zap: Zap,
  shield: Shield,
  crosshair: Crosshair,
  gun: Crosshair,
  compass: Compass,
  target: Target,
  ghost: Ghost,
  skull: Skull,
  skullcrossbones: Skull,
  eye: Eye,
  moon: Moon,
  alerttriangle: AlertTriangle,
  heart: Heart,
  smile: Smile,
  laugh: Laugh,
  maskstheater: Laugh,
  users: Users,
  sparkles: Sparkles,
  rocket: Rocket,
  bot: Bot,
  crown: Crown,
  wand2: Wand2,
  hatwizard: Wand2,
  gamepad2: Gamepad2,
  cat: Cat,
  fingerprint: Fingerprint,
  search: Search,
  music: Music,
  headphones: Headphones,
  bookopen: BookOpen,
  hourglass: Hourglass,
  trophy: Trophy,
};

function normalizeIconKey(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/\b(fa-solid|fa-regular|fa-brands|fas|far|fab|fa)\b/g, '')
    .replace(/fa-/g, '')
    .replace(/[^a-z0-9]/g, '');
}

interface GenreIconProps {
  icon?: string | null;
  size?: number;
  className?: string;
}

export const GenreIcon: React.FC<GenreIconProps> = ({
  icon,
  size = 15,
  className = '',
}) => {
  const trimmed = icon?.trim();
  if (!trimmed) {
    return <Film size={size} className={className} aria-hidden="true" />;
  }

  const key = normalizeIconKey(trimmed);
  const Matched = key ? ICON_MAP[key] : undefined;
  if (Matched) {
    return <Matched size={size} className={className} aria-hidden="true" />;
  }

  // Hỗ trợ icon dạng emoji hoặc ký tự đặc biệt ngắn
  if (!/^fa/i.test(trimmed) && Array.from(trimmed).length <= 2) {
    return (
      <span
        aria-hidden="true"
        className={`inline-flex items-center justify-center leading-none ${className}`}
        style={{ fontSize: `${size}px` }}
      >
        {trimmed}
      </span>
    );
  }

  return <Film size={size} className={className} aria-hidden="true" />;
};

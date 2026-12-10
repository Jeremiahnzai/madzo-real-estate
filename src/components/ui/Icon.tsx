import {
  Camera,
  Compass,
  DoorOpen,
  FileText,
  Home,
  KeyRound,
  Map,
  MessagesSquare,
  Scale,
  TrendingUp,
  type LucideIcon,
} from 'lucide-react';

const icons: Record<string, LucideIcon> = { Camera, Compass, DoorOpen, FileText, Home, KeyRound, Map, MessagesSquare, Scale, TrendingUp };

export function ServiceIcon({ name, size = 26, className }: { name: string; size?: number; className?: string }) {
  const I = icons[name] ?? Compass;
  return <I size={size} strokeWidth={1.25} aria-hidden="true" className={className} />;
}

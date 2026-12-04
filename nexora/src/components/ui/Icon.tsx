import {
  UtensilsCrossed, Stethoscope, Scissors, Dumbbell, Building2, ShoppingBag, Wrench, Store, Code2, BrainCircuit,
  Zap, Compass, Layers, Circle, Loader, Eye, CheckCircle2, XCircle, StickyNote, Phone, MessageCircle, Mail, Users,
  MapPin, AtSign, Footprints, FileText, RefreshCw, Undo2, Handshake, Coffee, Car, Home, Briefcase, Heart, GraduationCap,
  PawPrint, Sparkles, Rocket, Globe, Bot, Palette, Camera, Truck, Hotel, Music, Plane, Gem, Shirt, Baby, Scale,
  type LucideProps,
} from "lucide-react";

export const ICONS = {
  UtensilsCrossed, Stethoscope, Scissors, Dumbbell, Building2, ShoppingBag, Wrench, Store, Code2, BrainCircuit, Zap,
  Compass, Layers, Circle, Loader, Eye, CheckCircle2, XCircle, StickyNote, Phone, MessageCircle, Mail, Users, MapPin,
  AtSign, Footprints, FileText, RefreshCw, Undo2, Handshake, Coffee, Car, Home, Briefcase, Heart, GraduationCap,
  PawPrint, Sparkles, Rocket, Globe, Bot, Palette, Camera, Truck, Hotel, Music, Plane, Gem, Shirt, Baby, Scale,
} as const;

export type IconName = keyof typeof ICONS;
export const ICON_NAMES = Object.keys(ICONS) as IconName[];

export function Icon({ name, ...props }: { name: string } & LucideProps) {
  const C = ICONS[name as IconName] ?? Layers;
  return <C {...props} />;
}

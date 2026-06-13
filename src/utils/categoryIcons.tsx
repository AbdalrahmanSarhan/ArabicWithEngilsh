import {
  MessageCircle, Target, Award, ClipboardCheck, Briefcase, BookOpen,
  Baby, Building, GraduationCap, Globe, Compass, LucideIcon,
} from 'lucide-react';

// Static map from the icon names stored in shared/models/categories.ts to their
// Lucide components. Kept static (no dynamic-by-string import) so the bundler
// can tree-shake and there is no runtime resolution risk.
const ICON_MAP: Record<string, LucideIcon> = {
  MessageCircle,
  Target,
  Award,
  ClipboardCheck,
  Briefcase,
  BookOpen,
  Baby,
  Building,
  GraduationCap,
  Globe,
  Compass,
};

export function getCategoryIcon(name?: string | null): LucideIcon {
  return (name && ICON_MAP[name]) || Compass;
}

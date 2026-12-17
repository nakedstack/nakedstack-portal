// Icona del blocco callout: mappa il nome inviato dal backend su un'icona Phosphor.
// Nessuna logica di dominio: solo una tabella di corrispondenza nome -> componente.

import {
  Lightbulb,
  Info,
  Warning,
  Note,
  TipJar,
  CheckCircle,
  Star,
  Question,
  Flag,
  BookmarkSimple,
  PushPin,
  Sparkle,
  Quotes,
  Code,
  ListBullets,
  TextHOne,
  Bug,
  Fire,
  Heart,
  ThumbsUp,
  ThumbsDown,
  Lightning,
  type Icon,
} from '@phosphor-icons/react';

const ICONS: Record<string, Icon> = {
  lightbulb: Lightbulb,
  light_bulb: Lightbulb,
  'light-bulb': Lightbulb,
  idea: Lightbulb,
  info: Info,
  warning: Warning,
  alert: Warning,
  note: Note,
  tip: TipJar,
  check: CheckCircle,
  star: Star,
  question: Question,
  flag: Flag,
  bookmark: BookmarkSimple,
  pin: PushPin,
  sparkle: Sparkle,
  quote: Quotes,
  code: Code,
  list: ListBullets,
  heading: TextHOne,
  bug: Bug,
  fire: Fire,
  heart: Heart,
  thumbs_up: ThumbsUp,
  thumbs_down: ThumbsDown,
  lightning: Lightning,
};

export function CalloutIcon({ name }: { name?: string | null }) {
  const key = (name ?? '').trim().toLowerCase();
  const IconComponent = ICONS[key] ?? Lightbulb;
  return <IconComponent size={18} weight="duotone" />;
}

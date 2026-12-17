export type VariantMap = Record<string, string>;
export type VariantSet = Record<string, VariantMap>;

/** Risolve un set di varianti in una stringa di classi. */
export function resolveVariants(
  variants: VariantSet,
  selected: Record<string, string | undefined>,
): string {
  return Object.entries(selected)
    .map(([key, value]) => (value ? variants[key]?.[value] : ''))
    .filter(Boolean)
    .join(' ');
}
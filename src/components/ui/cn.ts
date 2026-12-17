export type ClassValue = string | false | null | undefined;

/** Unisce le classi CSS ignorando i valori falsy. */
export function cn(...classes: ClassValue[]): string {
  return classes.filter(Boolean).join(' ');
}
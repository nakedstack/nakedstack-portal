import type { ReactNode } from 'react';

interface Props {
  icon: ReactNode;
  label: string;
  hint?: string;
}

/** Stato vuoto semplice per le sezioni della sidebar. */
export function SidebarEmpty({ icon, label, hint }: Props) {
  return (
    <div className="mx-3 flex flex-col items-center gap-1.5 rounded-[7px] bg-white/[0.04] px-3 py-4 text-center">
      <span className="text-white/25">{icon}</span>
      <span className="text-[0.8rem] text-white/45">{label}</span>
      {hint && <span className="text-[0.72rem] text-white/30">{hint}</span>}
    </div>
  );
}
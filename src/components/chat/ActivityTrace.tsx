import type { WorkStep } from '@/types';

const KIND_LABEL: Record<string, string> = {
  jev: 'JEV',
  agent: 'Agente',
  subagent: 'Sotto agente',
  skill: 'Skill',
};

interface Props {
  steps: WorkStep[];
  live?: boolean;
}

/** Traccia compatta delle attivita: chi sta lavorando e cosa sta facendo. */
export function ActivityTrace({ steps, live = false }: Props) {
  if (steps.length === 0) return null;

  return (
    <div className="flex flex-col gap-1 self-start rounded-lg bg-white/[0.04] px-3 py-2 text-[0.72rem] leading-relaxed text-white/60">
      <span className="text-white/40">{live ? 'In corso' : 'Attività'}</span>
      {steps.map((step, i) => (
        <div key={`${step.id}-${i}`} className="flex flex-wrap items-center gap-1.5">
          <span className="text-white/35">{KIND_LABEL[step.kind] ?? step.kind}</span>
          <span className="text-white/75">{step.name}</span>
          {step.detail && <span className="text-white/45">· {step.detail}</span>}
        </div>
      ))}
    </div>
  );
}

import type { ContentProfile } from "@/types";

function TagList({ label, values }: { label: string; values: string[] }) {
  if (values.length === 0) return null;
  return (
    <div className="flex flex-col gap-1">
      <span className="text-[0.72rem] text-faint">{label}</span>
      <div className="flex flex-wrap gap-1.5">
        {values.map((value) => (
          <span
            key={value}
            className="rounded-md border border-line bg-paper px-2 py-0.5 text-[0.72rem] text-muted"
          >
            {value}
          </span>
        ))}
      </div>
    </div>
  );
}

function TextList({ label, values }: { label: string; values: string[] }) {
  if (values.length === 0) return null;
  return (
    <div className="flex flex-col gap-1">
      <span className="text-[0.72rem] text-faint">{label}</span>
      <ul className="m-0 flex list-disc flex-col gap-0.5 pl-4 text-[0.8rem] text-muted">
        {values.map((value) => (
          <li key={value}>{value}</li>
        ))}
      </ul>
    </div>
  );
}

interface Props {
  profile: ContentProfile;
  label?: string;
}

export function ContentProfilePanel({ profile, label = "Profilo" }: Props) {
  const hasMeta =
    profile.audience ||
    profile.difficulty ||
    profile.language ||
    profile.maturity;
  return (
    <details className="mb-4 rounded-md border border-line-soft px-3 py-2">
      <summary className="cursor-pointer text-[0.8rem] font-medium text-muted">
        {label}
      </summary>
      <div className="mt-3 flex flex-col gap-3">
        {profile.summary && (
          <p className="m-0 text-[0.85rem] leading-relaxed text-muted">
            {profile.summary}
          </p>
        )}
        <TagList label="Tag" values={profile.tags} />
        <TagList label="Temi" values={profile.themes} />
        <TagList label="Argomenti" values={profile.topics} />
        <TagList label="Parole chiave" values={profile.keywords} />
        <TagList label="Tipi di contenuto" values={profile.contentTypes} />
        <TagList label="Concetti chiave" values={profile.keyConcepts} />
        <TagList label="Strumenti" values={profile.tools} />
        <TagList label="Tecnologie" values={profile.technologies} />
        {hasMeta && (
          <div className="flex flex-wrap gap-3 text-[0.78rem] text-muted">
            {profile.audience && <span>Pubblico: {profile.audience}</span>}
            {profile.difficulty && (
              <span>Difficoltà: {profile.difficulty}</span>
            )}
            {profile.language && <span>Lingua: {profile.language}</span>}
            {profile.maturity && <span>Stato: {profile.maturity}</span>}
          </div>
        )}
        <TextList label="Buone pratiche" values={profile.bestPractices} />
        <TextList label="Errori comuni" values={profile.commonMisconceptions} />
        <TextList label="Quando usarla" values={profile.placementHints} />
        <TextList label="Cosa non appartiene" values={profile.notBelongsHere} />
        <TextList label="Domande aperte" values={profile.openQuestions} />
        <TextList label="Prossimi passi" values={profile.nextSteps} />
      </div>
    </details>
  );
}

import { useEffect, useMemo, useState } from "react";
import { ListChecks, PaperPlaneRight } from "@phosphor-icons/react";
import { Button, Checkbox, Input } from "@/components/ui";
import type { AgentQuestion } from "@/types";

interface Props {
  question: AgentQuestion;
  disabled?: boolean;
  onSubmit: (labels: string[], otherText?: string) => void;
}

export function QuestionOptions({
  question,
  disabled = false,
  onSubmit,
}: Props) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [otherSelected, setOtherSelected] = useState(false);
  const [otherText, setOtherText] = useState("");

  useEffect(() => {
    setSelectedIds(new Set());
    setOtherSelected(false);
    setOtherText("");
  }, [question]);

  const selectedLabels = useMemo(
    () =>
      question.options
        .filter((option) => selectedIds.has(option.id))
        .map((option) => option.label),
    [question.options, selectedIds],
  );

  const trimmedOther = otherText.trim();
  const canSubmit =
    selectedLabels.length > 0 || (otherSelected && trimmedOther.length > 0);

  function toggleOption(id: string, checked: boolean) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  function handleSubmit() {
    if (!canSubmit || disabled) return;
    onSubmit(
      selectedLabels,
      otherSelected && trimmedOther.length > 0 ? trimmedOther : undefined,
    );
  }

  return (
    <div
      className="flex w-full flex-col gap-3 self-start rounded-xl border border-white/10 bg-white/[0.05] p-3.5 shadow-[0_8px_24px_rgba(0,0,0,0.18)]"
      role="group"
      aria-label="Opzioni di risposta"
    >
      <div className="flex items-center gap-1.5 px-1 text-[0.7rem] font-medium uppercase tracking-[0.08em] text-white/40">
        <ListChecks size={13} />
        Scegli una o più opzioni
      </div>
      <div className="flex flex-col gap-1">
        {question.options.map((option) => (
          <Checkbox
            key={option.id}
            tone="dark"
            label={option.label}
            description={option.description ?? undefined}
            checked={selectedIds.has(option.id)}
            onChange={(e) => toggleOption(option.id, e.target.checked)}
            disabled={disabled}
          />
        ))}
      </div>
      <div className="flex flex-col gap-2 border-t border-white/10 pt-3">
        <Checkbox
          tone="dark"
          label="Altro"
          description="Scrivi una risposta libera"
          checked={otherSelected}
          onChange={(e) => {
            setOtherSelected(e.target.checked);
            if (!e.target.checked) setOtherText("");
          }}
          disabled={disabled}
        />
        <div className="ml-7">
          <Input
            tone="dark"
            inputSize="sm"
            placeholder="Scrivi la tua risposta…"
            value={otherText}
            onChange={(e) => {
              setOtherText(e.target.value);
              if (e.target.value.trim().length > 0) setOtherSelected(true);
            }}
            disabled={disabled}
            aria-label="Altra risposta"
            className="h-10"
          />
        </div>
      </div>
      <div className="flex justify-end">
        <Button
          type="button"
          variant="primaryOnDark"
          size="sm"
          icon={<PaperPlaneRight size={14} weight="duotone" />}
          disabled={disabled || !canSubmit}
          onClick={handleSubmit}
        >
          Invia
        </Button>
      </div>
    </div>
  );
}

import { Sparkle } from '@phosphor-icons/react';
import { Button } from '@/components/ui';

interface Props {
  onClick: () => void;
}

/** Pulsante flottante indipendente per aprire l'assistente AI. */
export function AiTriggerButton({ onClick }: Props) {
  return (
    <Button
      variant="primary"
      size="md"
      icon={<Sparkle size={16} weight="fill" />}
      className="fixed bottom-6 right-6 z-[300] h-11"
      onClick={onClick}
      aria-label="Apri AI"
    >
      Chiedi all&apos;AI
    </Button>
  );
}
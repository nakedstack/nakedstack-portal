import type { AiBlockOp, AiPreview, ChatEntry } from '@/types';

export type { ChatEntry };

export interface ChatAdapter {
  history: ChatEntry[];
  isLoading: boolean;
  isEnriching: boolean;
  placeholder: string;
  emptyHint: string;
  send: (message: string) => void | Promise<void>;
  onKeywordClick?: (term: string) => void;

  pendingOps?: AiBlockOp[];
  preview?: AiPreview | null;
  applyOps?: () => void | Promise<void>;
  discardOps?: () => void;
}

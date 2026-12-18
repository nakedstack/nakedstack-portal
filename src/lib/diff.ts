// Diff a livello di parola tra due testi, per mostrare le modifiche inline.

export type DiffSegmentType = "equal" | "removed" | "added";

export interface DiffSegment {
  type: DiffSegmentType;
  text: string;
}

const MAX_CELLS = 500_000;

function tokenize(text: string): string[] {
  return text.match(/\S+\s*/g) ?? [];
}

export function diffWords(oldText: string, newText: string): DiffSegment[] {
  if (oldText === newText) {
    return oldText ? [{ type: "equal", text: oldText }] : [];
  }

  const a = tokenize(oldText);
  const b = tokenize(newText);
  const n = a.length;
  const m = b.length;

  if (n === 0) return [{ type: "added", text: newText }];
  if (m === 0) return [{ type: "removed", text: oldText }];

  // Testi troppo lunghi: evita una matrice enorme e mostra la sostituzione completa.
  if (n * m > MAX_CELLS) {
    return [
      { type: "removed", text: oldText },
      { type: "added", text: newText },
    ];
  }

  // dp[i][j] = lunghezza della LCS tra a[i..] e b[j..].
  const dp: number[][] = Array.from({ length: n + 1 }, () =>
    new Array<number>(m + 1).fill(0),
  );
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i][j] =
        a[i] === b[j]
          ? dp[i + 1][j + 1] + 1
          : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }

  const segments: DiffSegment[] = [];
  const push = (type: DiffSegmentType, text: string) => {
    if (!text) return;
    const last = segments[segments.length - 1];
    if (last && last.type === type) last.text += text;
    else segments.push({ type, text });
  };

  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      push("equal", a[i]);
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      push("removed", a[i]);
      i++;
    } else {
      push("added", b[j]);
      j++;
    }
  }
  while (i < n) push("removed", a[i++]);
  while (j < m) push("added", b[j++]);

  return segments;
}

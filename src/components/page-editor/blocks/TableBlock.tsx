import type { BlockComponentProps } from '@/types';

export function TableBlock({ block, onUpdate, readOnly }: BlockComponentProps) {
  const rows = block.content.table ?? [];
  if (rows.length === 0) {
    return <div className="text-[0.85rem] text-faint">Tabella vuota</div>;
  }

  const header = rows[0];
  const body = rows.slice(1);

  function updateCell(rowIndex: number, cellIndex: number, value: string) {
    const next = rows.map((row, r) =>
      row.map((cell, c) => (r === rowIndex && c === cellIndex ? value : cell)),
    );
    onUpdate(block.id, { content: { ...block.content, table: next } });
  }

  return (
    <div className="my-2 overflow-x-auto">
      <table className="w-full border-collapse text-[0.85rem]">
        <thead>
          <tr>
            {header.map((cell, c) => (
              <th key={c} className="border border-line px-2 py-1 text-left font-semibold text-ink">
                <div
                  contentEditable={!readOnly}
                  suppressContentEditableWarning
                  onBlur={e => updateCell(0, c, e.currentTarget.textContent ?? '')}
                  className="outline-none"
                >
                  {cell}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {body.map((row, r) => (
            <tr key={r}>
              {row.map((cell, c) => (
                <td key={c} className="border border-line px-2 py-1 align-top text-ink">
                  <div
                    contentEditable={!readOnly}
                    suppressContentEditableWarning
                    onBlur={e => updateCell(r + 1, c, e.currentTarget.textContent ?? '')}
                    className="outline-none"
                  >
                    {cell}
                  </div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

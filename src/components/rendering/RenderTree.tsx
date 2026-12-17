// Mappa i nodi di rendering inviati dal server su elementi HTML.
// Nessuna logica, nessuna conversione: ogni nodo ha gia tipo, testo e figli decisi dal backend.

import { useState } from "react";
import { Copy, Check } from "@phosphor-icons/react";
import type { RenderNode } from "@/types";

type Tone = "light" | "dark";

interface Props {
  nodes: RenderNode[];
  onKeywordClick?: (term: string) => void;
  tone?: Tone;
}

export function RenderTree({ nodes, onKeywordClick, tone = "light" }: Props) {
  return (
    <>
      {nodes.map((node, i) => (
        <RenderNodeView
          key={i}
          node={node}
          onKeywordClick={onKeywordClick}
          tone={tone}
        />
      ))}
    </>
  );
}

function RenderNodeView({
  node,
  onKeywordClick,
  tone,
}: {
  node: RenderNode;
  onKeywordClick?: (term: string) => void;
  tone: Tone;
}) {
  const children = node.children ?? [];
  const dark = tone === "dark";

  switch (node.type) {
    case "paragraph":
      return (
        <p
          className={
            dark
              ? "my-1 text-[0.85rem] leading-relaxed text-white/90"
              : undefined
          }
        >
          <RenderTree
            nodes={children}
            onKeywordClick={onKeywordClick}
            tone={tone}
          />
        </p>
      );
    case "text":
      return <span>{node.text}</span>;
    case "bold":
      return (
        <strong className={dark ? "font-semibold text-white" : undefined}>
          {node.text}
        </strong>
      );
    case "inline-code":
      return (
        <code
          className={
            dark
              ? "rounded bg-white/10 px-1 py-0.5 font-mono text-[0.8em] text-[#7cc4ff]"
              : "inline-code"
          }
        >
          {node.text}
        </code>
      );
    case "keyword":
      return onKeywordClick ? (
        <button
          className={
            dark
              ? "text-[#7cc4ff] underline-offset-2 hover:underline"
              : "keyword-link"
          }
          onClick={() => onKeywordClick(node.text ?? "")}
          title={`Approfondisci: ${node.text}`}
        >
          {node.text}
        </button>
      ) : (
        <span className={dark ? "text-[#7cc4ff]" : "keyword-link"}>
          {node.text}
        </span>
      );
    case "code":
      return (
        <CodeBlock
          language={node.language ?? ""}
          code={node.text ?? ""}
          tone={tone}
        />
      );
    case "table":
      return (
        <div className={dark ? "my-2 overflow-x-auto" : "md-table-wrap"}>
          <table
            className={
              dark ? "w-full border-collapse text-[0.78rem]" : "md-table"
            }
          >
            <RenderTree
              nodes={children}
              onKeywordClick={onKeywordClick}
              tone={tone}
            />
          </table>
        </div>
      );
    case "table-head":
      return (
        <thead>
          <RenderTree
            nodes={children}
            onKeywordClick={onKeywordClick}
            tone={tone}
          />
        </thead>
      );
    case "table-body":
      return (
        <tbody>
          <RenderTree
            nodes={children}
            onKeywordClick={onKeywordClick}
            tone={tone}
          />
        </tbody>
      );
    case "table-row":
      return (
        <tr>
          <RenderTree
            nodes={children}
            onKeywordClick={onKeywordClick}
            tone={tone}
          />
        </tr>
      );
    case "table-cell":
      return (
        <td
          className={
            dark
              ? "border border-white/10 px-2 py-1 align-top text-white/85"
              : undefined
          }
        >
          <RenderTree
            nodes={children}
            onKeywordClick={onKeywordClick}
            tone={tone}
          />
        </td>
      );
    case "ul":
      return (
        <ul
          className={
            dark
              ? "my-1 list-disc pl-5 text-[0.85rem] text-white/90"
              : "result-block--list"
          }
        >
          <RenderTree
            nodes={children}
            onKeywordClick={onKeywordClick}
            tone={tone}
          />
        </ul>
      );
    case "ol":
      return (
        <ol
          className={
            dark
              ? "my-1 list-decimal pl-5 text-[0.85rem] text-white/90"
              : "result-block--list result-block--list-ol"
          }
        >
          <RenderTree
            nodes={children}
            onKeywordClick={onKeywordClick}
            tone={tone}
          />
        </ol>
      );
    case "li":
      return (
        <li className={dark ? "mb-1" : undefined}>
          <RenderTree
            nodes={children}
            onKeywordClick={onKeywordClick}
            tone={tone}
          />
        </li>
      );
    case "mixed":
      return (
        <>
          <RenderTree
            nodes={children}
            onKeywordClick={onKeywordClick}
            tone={tone}
          />
        </>
      );
    default:
      return null;
  }
}

function CodeBlock({
  language,
  code,
  tone,
}: {
  language: string;
  code: string;
  tone: Tone;
}) {
  const [copied, setCopied] = useState(false);
  const dark = tone === "dark";

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  }

  return (
    <pre
      className={
        dark
          ? "relative my-2 overflow-x-auto rounded-md bg-black/30 p-3 font-mono text-[0.78rem] leading-relaxed text-white/85"
          : "code-block"
      }
    >
      {language && (
        <span
          className={
            dark
              ? "mb-1 block text-[0.68rem] uppercase tracking-wide text-white/40"
              : "code-block__lang"
          }
        >
          {language}
        </span>
      )}
      <button
        className={
          dark
            ? "absolute right-2 top-2 rounded p-1 text-white/50 hover:bg-white/10 hover:text-white"
            : "copy-btn"
        }
        onClick={handleCopy}
        title="Copia il codice"
      >
        {copied ? <Check size={14} weight="bold" /> : <Copy size={14} />}
      </button>
      <code className={dark ? "whitespace-pre" : undefined}>{code}</code>
    </pre>
  );
}

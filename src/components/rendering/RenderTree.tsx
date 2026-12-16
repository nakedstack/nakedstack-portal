// Mappa i nodi di rendering inviati dal server su elementi HTML.
// Nessuna logica, nessuna conversione: ogni nodo ha gia tipo, testo e figli decisi dal backend.

import { useState } from 'react';
import { Copy, Check } from '@phosphor-icons/react';
import type { RenderNode } from '@/types';

interface Props {
  nodes: RenderNode[];
  onKeywordClick?: (term: string) => void;
}

export function RenderTree({ nodes, onKeywordClick }: Props) {
  return <>{nodes.map((node, i) => <RenderNodeView key={i} node={node} onKeywordClick={onKeywordClick} />)}</>;
}

function RenderNodeView({ node, onKeywordClick }: { node: RenderNode; onKeywordClick?: (term: string) => void }) {
  const children = node.children ?? [];

  switch (node.type) {
    case 'paragraph':
      return <p><RenderTree nodes={children} onKeywordClick={onKeywordClick} /></p>;
    case 'text':
      return <span>{node.text}</span>;
    case 'bold':
      return <strong>{node.text}</strong>;
    case 'inline-code':
      return <code className="inline-code">{node.text}</code>;
    case 'keyword':
      return onKeywordClick
        ? <button className="keyword-link" onClick={() => onKeywordClick(node.text ?? '')} title={`Approfondisci: ${node.text}`}>{node.text}</button>
        : <span className="keyword-link">{node.text}</span>;
    case 'code':
      return <CodeBlock language={node.language ?? ''} code={node.text ?? ''} />;
    case 'table':
      return <div className="md-table-wrap"><table className="md-table"><RenderTree nodes={children} onKeywordClick={onKeywordClick} /></table></div>;
    case 'table-head':
      return <thead><RenderTree nodes={children} onKeywordClick={onKeywordClick} /></thead>;
    case 'table-body':
      return <tbody><RenderTree nodes={children} onKeywordClick={onKeywordClick} /></tbody>;
    case 'table-row':
      return <tr><RenderTree nodes={children} onKeywordClick={onKeywordClick} /></tr>;
    case 'table-cell':
      return <td><RenderTree nodes={children} onKeywordClick={onKeywordClick} /></td>;
    case 'ul':
      return <ul className="result-block--list"><RenderTree nodes={children} onKeywordClick={onKeywordClick} /></ul>;
    case 'ol':
      return <ol className="result-block--list result-block--list-ol"><RenderTree nodes={children} onKeywordClick={onKeywordClick} /></ol>;
    case 'li':
      return <li><RenderTree nodes={children} onKeywordClick={onKeywordClick} /></li>;
    case 'mixed':
      return <><RenderTree nodes={children} onKeywordClick={onKeywordClick} /></>;
    default:
      return null;
  }
}

function CodeBlock({ language, code }: { language: string; code: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* ignore */ }
  }

  return (
    <pre className="code-block">
      {language && <span className="code-block__lang">{language}</span>}
      <button className="copy-btn" onClick={handleCopy} title="Copia il codice">
        {copied ? <Check size={14} weight="bold" /> : <Copy size={14} />}
      </button>
      <code>{code}</code>
    </pre>
  );
}

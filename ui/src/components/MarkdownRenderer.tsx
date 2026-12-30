import React, { useState } from 'react';
import { Check, Copy, Link as LinkIcon } from 'lucide-react';
import { slugifyHeading } from '../data/wikiRegistry';
import { SequenceDiagram } from './SequenceDiagram';

interface MarkdownRendererProps {
  markdown: string;
  onNavigateLink: (href: string) => void;
  onAnchorCopied?: (anchorId: string) => void;
}

const HTTP_METHOD_RE = /^(GET|POST|PATCH|PUT|DELETE)(\s+\/.*)?$/;

function CodeBlock({ language, code }: { language: string; code: string }) {
  const [copied, setCopied] = useState(false);

  if (language.toLowerCase() === 'mermaid' && code.trim().startsWith('sequenceDiagram')) {
    return <SequenceDiagram source={code} />;
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard unavailable
    }
  }

  return (
    <div className="doc-code-block">
      <div className="doc-code-header">
        <span className="doc-code-lang">{language || 'text'}</span>
        <button type="button" className="doc-inline-action" onClick={handleCopy}>
          {copied ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="doc-code-pre">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function renderInline(
  text: string,
  onNavigateLink: (href: string) => void,
  keyPrefix: string
): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  let remaining = text;
  let idx = 0;

  // Match inline tokens in order: code, links, bold, italic
  const tokenRe =
    /(`[^`]+`)|(\[[^\]]+\]\([^)]+\))|(\*\*[^*]+\*\*)|(\*[^*\s][^*]*\*)/;

  while (remaining.length > 0) {
    const match = remaining.match(tokenRe);
    if (!match || match.index === undefined) {
      nodes.push(remaining);
      break;
    }

    if (match.index > 0) {
      nodes.push(remaining.slice(0, match.index));
    }

    const token = match[0];
    const key = `${keyPrefix}-${idx}`;
    idx += 1;

    if (token.startsWith('`') && token.endsWith('`')) {
      const inner = token.slice(1, -1);
      const methodMatch = inner.match(HTTP_METHOD_RE);
      if (methodMatch) {
        nodes.push(
          <code key={key} className="doc-inline-code">
            <span className={`http-method ${methodMatch[1]}`}>{methodMatch[1]}</span>
            {methodMatch[2] || ''}
          </code>
        );
      } else {
        nodes.push(
          <code key={key} className="doc-inline-code">
            {inner}
          </code>
        );
      }
    } else if (token.startsWith('[')) {
      const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch) {
        const [, rawLabel, href] = linkMatch;
        const cleanLabel = rawLabel.replace(/^"|"$/g, '');
        const isExternal = /^https?:\/\//i.test(href);
        if (isExternal) {
          nodes.push(
            <a
              key={key}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="doc-link"
            >
              {cleanLabel}
            </a>
          );
        } else {
          nodes.push(
            <a
              key={key}
              href={href}
              className="doc-link"
              onClick={(e) => {
                e.preventDefault();
                onNavigateLink(href);
              }}
            >
              {renderInline(cleanLabel, onNavigateLink, `${key}-lbl`)}
            </a>
          );
        }
      } else {
        nodes.push(token);
      }
    } else if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push(
        <strong key={key}>
          {renderInline(token.slice(2, -2), onNavigateLink, `${key}-b`)}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      nodes.push(
        <em key={key}>
          {renderInline(token.slice(1, -1), onNavigateLink, `${key}-i`)}
        </em>
      );
    } else {
      nodes.push(token);
    }

    remaining = remaining.slice(match.index + token.length);
  }

  return nodes;
}

function splitTableRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  const cells: string[] = [];
  let current = '';
  let inCode = false;
  for (let i = 0; i < trimmed.length; i += 1) {
    const ch = trimmed[i];
    if (ch === '`') {
      inCode = !inCode;
      current += ch;
    } else if (ch === '\\' && trimmed[i + 1] === '|') {
      current += '|';
      i += 1;
    } else if (ch === '|' && !inCode) {
      cells.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

function isTableSeparator(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.includes('|') || !trimmed.includes('-')) return false;
  return /^\|?(\s*:?-{2,}:?\s*\|)+\s*:?-{2,}:?\s*\|?$/.test(trimmed);
}

function isBoxRule(line: string): boolean {
  const trimmed = line.trim();
  return /^[-*_]{3,}$/.test(trimmed) || /^─{6,}$/.test(trimmed);
}

export function MarkdownRenderer({
  markdown,
  onNavigateLink,
  onAnchorCopied,
}: MarkdownRendererProps) {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const blocks: React.ReactNode[] = [];
  const usedHeadingIds = new Map<string, number>();

  const nextHeadingId = (text: string) => {
    const base = slugifyHeading(text) || 'section';
    const count = usedHeadingIds.get(base) || 0;
    usedHeadingIds.set(base, count + 1);
    return count === 0 ? base : `${base}-${count}`;
  };

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Fenced code blocks
    const fenceMatch = trimmed.match(/^```([A-Za-z0-9_+-]*)/);
    if (fenceMatch) {
      const lang = fenceMatch[1] || '';
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      i += 1; // skip closing fence
      blocks.push(<CodeBlock key={`code-${i}`} language={lang} code={codeLines.join('\n')} />);
      continue;
    }

    // Horizontal rules
    if (isBoxRule(trimmed)) {
      blocks.push(<hr key={`hr-${i}`} className="doc-hr" />);
      i += 1;
      continue;
    }

    // Headings
    const headingMatch = line.match(/^(#{1,4})\s+(.+?)\s*$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const rawText = headingMatch[2];
      // H1 is already rendered in the article header by DocsView — skip duplicate top H1
      if (level === 1 && blocks.length === 0) {
        i += 1;
        continue;
      }
      const plainText = rawText
        .replace(/`([^`]+)`/g, '$1')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .trim();
      const id = level === 2 || level === 3 ? nextHeadingId(plainText) : undefined;
      const Tag = (`h${level}` as 'h1' | 'h2' | 'h3' | 'h4');

      blocks.push(
        <Tag key={`h-${i}`} id={id} className={`doc-h${level}`}>
          <span>{renderInline(rawText, onNavigateLink, `h-${i}`)}</span>
          {id && (
            <button
              type="button"
              className="doc-anchor-btn"
              aria-label={`Copy link to ${plainText}`}
              onClick={() => {
                if (onAnchorCopied) onAnchorCopied(id);
              }}
            >
              <LinkIcon size={13} aria-hidden="true" />
            </button>
          )}
        </Tag>
      );
      i += 1;
      continue;
    }

    // GFM tables
    if (
      line.includes('|') &&
      i + 1 < lines.length &&
      isTableSeparator(lines[i + 1])
    ) {
      const headerCells = splitTableRow(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim() && lines[i].includes('|')) {
        rows.push(splitTableRow(lines[i]));
        i += 1;
      }
      blocks.push(
        <div key={`tbl-${i}`} className="doc-table-wrap">
          <table className="data-table doc-table">
            <thead>
              <tr>
                {headerCells.map((cell, ci) => (
                  <th key={ci}>{renderInline(cell, onNavigateLink, `th-${i}-${ci}`)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, ri) => (
                <tr key={ri}>
                  {headerCells.map((_, ci) => (
                    <td key={ci}>
                      {renderInline(row[ci] || '', onNavigateLink, `td-${i}-${ri}-${ci}`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Blockquotes
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i += 1;
      }
      blocks.push(
        <blockquote key={`q-${i}`} className="doc-callout">
          {renderInline(quoteLines.join(' '), onNavigateLink, `q-${i}`)}
        </blockquote>
      );
      continue;
    }

    // Unordered list
    if (/^[-*]\s+/.test(trimmed)) {
      const items: Array<{ text: string; indent: number }> = [];
      while (i < lines.length) {
        const cur = lines[i];
        const m = cur.match(/^(\s*)[-*]\s+(.*)$/);
        if (m) {
          items.push({ indent: m[1].length, text: m[2] });
          i += 1;
        } else if (cur.trim() && /^\s{2,}\S/.test(cur) && items.length > 0) {
          items[items.length - 1].text += ` ${cur.trim()}`;
          i += 1;
        } else {
          break;
        }
      }
      blocks.push(
        <ul key={`ul-${i}`} className="doc-list">
          {items.map((item, li) => (
            <li
              key={li}
              className={item.indent >= 2 ? 'doc-list-nested' : undefined}
            >
              {renderInline(item.text, onNavigateLink, `ul-${i}-${li}`)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length) {
        const cur = lines[i];
        const m = cur.match(/^\s*\d+\.\s+(.*)$/);
        if (m) {
          items.push(m[1]);
          i += 1;
        } else if (cur.trim() && /^\s{2,}\S/.test(cur) && items.length > 0) {
          items[items.length - 1] += ` ${cur.trim()}`;
          i += 1;
        } else {
          break;
        }
      }
      blocks.push(
        <ol key={`ol-${i}`} className="doc-list doc-list-ordered">
          {items.map((item, li) => (
            <li key={li}>{renderInline(item, onNavigateLink, `ol-${i}-${li}`)}</li>
          ))}
        </ol>
      );
      continue;
    }

    // Quiet trailing "Source: ..." attribution line
    if (/^Source:\s+/i.test(trimmed)) {
      blocks.push(
        <p key={`src-${i}`} className="doc-source-line">
          {renderInline(trimmed, onNavigateLink, `src-${i}`)}
        </p>
      );
      i += 1;
      continue;
    }

    // Paragraph (consume contiguous plain lines)
    const paraLines: string[] = [];
    while (i < lines.length) {
      const cur = lines[i];
      const curTrim = cur.trim();
      if (
        !curTrim ||
        curTrim.startsWith('```') ||
        curTrim.startsWith('#') ||
        curTrim.startsWith('>') ||
        isBoxRule(curTrim) ||
        /^[-*]\s+/.test(curTrim) ||
        /^\d+\.\s+/.test(curTrim) ||
        (cur.includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1]))
      ) {
        break;
      }
      paraLines.push(curTrim);
      i += 1;
    }
    if (paraLines.length) {
      blocks.push(
        <p key={`p-${i}`} className="doc-paragraph">
          {renderInline(paraLines.join(' '), onNavigateLink, `p-${i}`)}
        </p>
      );
    }
  }

  return <div className="doc-prose">{blocks}</div>;
}

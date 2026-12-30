import React, { useMemo, useState } from 'react';
import { Code2, Eye } from 'lucide-react';

interface Participant {
  id: string;
  label: string;
}

interface SequenceMessage {
  kind: 'message';
  from: string;
  to: string;
  label: string;
  dashed: boolean;
  depth: number;
}

interface SequenceBlockStart {
  kind: 'block-start';
  blockType: string;
  label: string;
  depth: number;
}

interface SequenceBlockBranch {
  kind: 'block-branch';
  label: string;
  depth: number;
}

interface SequenceBlockEnd {
  kind: 'block-end';
  depth: number;
}

type SequenceStep =
  | SequenceMessage
  | SequenceBlockStart
  | SequenceBlockBranch
  | SequenceBlockEnd;

interface ParsedSequence {
  participants: Participant[];
  steps: SequenceStep[];
}

function parseSequenceDiagram(source: string): ParsedSequence | null {
  const lines = source
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('%%'));

  if (!lines.length || !lines[0].startsWith('sequenceDiagram')) {
    return null;
  }

  const participants: Participant[] = [];
  const participantMap = new Map<string, Participant>();
  const ensureParticipant = (id: string, label?: string) => {
    const cleanId = id.trim();
    if (!participantMap.has(cleanId)) {
      const p = { id: cleanId, label: (label || cleanId).trim() };
      participantMap.set(cleanId, p);
      participants.push(p);
    } else if (label) {
      participantMap.get(cleanId)!.label = label.trim();
    }
  };

  const steps: SequenceStep[] = [];
  let depth = 0;

  for (let i = 1; i < lines.length; i += 1) {
    const line = lines[i];

    const pMatch = line.match(/^(?:participant|actor)\s+(\S+)(?:\s+as\s+(.+))?$/i);
    if (pMatch) {
      ensureParticipant(pMatch[1], pMatch[2]);
      continue;
    }

    const blockMatch = line.match(/^(alt|opt|loop|par|critical|break)\b\s*(.*)$/i);
    if (blockMatch) {
      steps.push({
        kind: 'block-start',
        blockType: blockMatch[1].toLowerCase(),
        label: blockMatch[2].trim(),
        depth,
      });
      depth += 1;
      continue;
    }

    const branchMatch = line.match(/^(else|and)\b\s*(.*)$/i);
    if (branchMatch) {
      steps.push({
        kind: 'block-branch',
        label: branchMatch[2].trim(),
        depth: Math.max(0, depth - 1),
      });
      continue;
    }

    if (/^end$/i.test(line)) {
      depth = Math.max(0, depth - 1);
      steps.push({ kind: 'block-end', depth });
      continue;
    }

    const msgMatch = line.match(/^([A-Za-z0-9_.-]+)\s*(-->>|->>|-->|->)\s*([A-Za-z0-9_.-]+)\s*:\s*(.+)$/);
    if (msgMatch) {
      const [, from, arrow, to, label] = msgMatch;
      ensureParticipant(from);
      ensureParticipant(to);
      steps.push({
        kind: 'message',
        from,
        to,
        label: label.trim(),
        dashed: arrow.startsWith('--'),
        depth,
      });
    }
  }

  if (!participants.length || !steps.length) {
    return null;
  }

  return { participants, steps };
}

function truncateText(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text;
  return `${text.slice(0, maxLen - 1).trimEnd()}…`;
}

export function SequenceDiagram({ source }: { source: string }) {
  const [showRaw, setShowRaw] = useState(false);
  const parsed = useMemo(() => parseSequenceDiagram(source), [source]);

  if (!parsed) {
    return (
      <div className="doc-code-block">
        <div className="doc-code-header">
          <span className="doc-code-lang">mermaid</span>
        </div>
        <pre className="doc-code-pre">
          <code>{source}</code>
        </pre>
      </div>
    );
  }

  const { participants, steps } = parsed;
  const colWidth = 176;
  const sidePad = 24;
  const topHeaderY = 16;
  const headerH = 44;
  const startY = topHeaderY + headerH + 26;
  const width = Math.max(540, participants.length * colWidth + sidePad * 2);

  const xOf = (id: string) => {
    const idx = participants.findIndex((p) => p.id === id);
    return sidePad + idx * colWidth + colWidth / 2;
  };

  let curY = startY;
  const rowPositions: Array<{ step: SequenceStep; y: number }> = [];
  const openBlocks: Array<{ startY: number; blockType: string; label: string; depth: number }> = [];
  const completedBlocks: Array<{
    startY: number;
    endY: number;
    blockType: string;
    label: string;
    depth: number;
  }> = [];
  const branchLines: Array<{ y: number; label: string; depth: number }> = [];

  for (const step of steps) {
    if (step.kind === 'block-start') {
      openBlocks.push({ startY: curY - 4, blockType: step.blockType, label: step.label, depth: step.depth });
      rowPositions.push({ step, y: curY });
      curY += 30;
    } else if (step.kind === 'block-branch') {
      branchLines.push({ y: curY - 4, label: step.label, depth: step.depth });
      rowPositions.push({ step, y: curY });
      curY += 28;
    } else if (step.kind === 'block-end') {
      const opened = openBlocks.pop();
      if (opened) {
        completedBlocks.push({
          ...opened,
          endY: curY - 2,
        });
      }
      curY += 16;
    } else {
      rowPositions.push({ step, y: curY });
      curY += 44;
    }
  }

  const totalHeight = curY + 26;
  const lifelineBottom = totalHeight - 18;
  const markerId = `seq-arrow-${Math.abs(source.length * 31 + participants.length)}`;
  const markerMutedId = `seq-arrow-dashed-${Math.abs(source.length * 17 + participants.length)}`;

  return (
    <div className="doc-diagram-card">
      <div className="doc-code-header">
        <span className="doc-code-lang">Sequence diagram</span>
        <button
          type="button"
          className="doc-inline-action"
          onClick={() => setShowRaw((v) => !v)}
        >
          {showRaw ? <Eye size={13} aria-hidden="true" /> : <Code2 size={13} aria-hidden="true" />}
          <span>{showRaw ? 'View diagram' : 'View source'}</span>
        </button>
      </div>

      {showRaw ? (
        <pre className="doc-code-pre">
          <code>{source}</code>
        </pre>
      ) : (
        <div className="doc-diagram-scroll">
          <svg
            viewBox={`0 0 ${width} ${totalHeight}`}
            width={width}
            height={totalHeight}
            className="doc-diagram-svg"
            role="img"
            aria-label={`Sequence diagram with participants ${participants.map((p) => p.label).join(', ')}`}
          >
            <defs>
              <marker
                id={markerId}
                viewBox="0 0 10 10"
                refX="8.5"
                refY="5"
                markerWidth="6.5"
                markerHeight="6.5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="#1d4ed8" />
              </marker>
              <marker
                id={markerMutedId}
                viewBox="0 0 10 10"
                refX="8.5"
                refY="5"
                markerWidth="6.5"
                markerHeight="6.5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="#64748b" />
              </marker>
            </defs>

            {/* Control flow frames (alt / opt / loop) */}
            {completedBlocks.map((b, i) => {
              const inset = 14 + b.depth * 10;
              return (
                <g key={`blk-${i}`}>
                  <rect
                    x={inset}
                    y={b.startY}
                    width={width - inset * 2}
                    height={Math.max(28, b.endY - b.startY)}
                    rx={6}
                    fill="#f8fafc"
                    stroke="#d8dee9"
                    strokeWidth={1}
                  />
                  <rect
                    x={inset}
                    y={b.startY}
                    width={46}
                    height={20}
                    rx={4}
                    fill="#eef3fe"
                    stroke="#c7d7fe"
                    strokeWidth={1}
                  />
                  <text
                    x={inset + 23}
                    y={b.startY + 13.5}
                    textAnchor="middle"
                    fontSize={10.5}
                    fontWeight={600}
                    fill="#1d4ed8"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {b.blockType}
                  </text>
                  {b.label && (
                    <text
                      x={inset + 56}
                      y={b.startY + 13.5}
                      fontSize={11.5}
                      fontWeight={600}
                      fill="#475467"
                      fontFamily="Plus Jakarta Sans, sans-serif"
                    >
                      {truncateText(b.label, 68)}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Alt/else horizontal dividers */}
            {branchLines.map((br, i) => {
              const inset = 14 + br.depth * 10;
              return (
                <g key={`br-${i}`}>
                  <line
                    x1={inset}
                    y1={br.y}
                    x2={width - inset}
                    y2={br.y}
                    stroke="#cbd5e1"
                    strokeDasharray="5 4"
                    strokeWidth={1}
                  />
                  <text
                    x={inset + 10}
                    y={br.y + 16}
                    fontSize={11}
                    fontWeight={600}
                    fill="#667085"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                  >
                    else {br.label ? `(${truncateText(br.label, 60)})` : ''}
                  </text>
                </g>
              );
            })}

            {/* Lifelines */}
            {participants.map((p) => {
              const x = xOf(p.id);
              return (
                <line
                  key={`line-${p.id}`}
                  x1={x}
                  y1={topHeaderY + headerH}
                  x2={x}
                  y2={lifelineBottom}
                  stroke="#e2e8f0"
                  strokeDasharray="4 4"
                  strokeWidth={1.2}
                />
              );
            })}

            {/* Participant header boxes */}
            {participants.map((p) => {
              const x = xOf(p.id);
              const boxW = Math.min(colWidth - 20, 158);
              const words = p.label.split(/\s+/);
              const lines: string[] = [];
              let current = '';
              for (const w of words) {
                if ((current + ' ' + w).trim().length > 19 && current) {
                  lines.push(current);
                  current = w;
                } else {
                  current = (current + ' ' + w).trim();
                }
              }
              if (current) lines.push(current);
              const displayLines = lines.slice(0, 2);
              return (
                <g key={`head-${p.id}`}>
                  <rect
                    x={x - boxW / 2}
                    y={topHeaderY}
                    width={boxW}
                    height={headerH}
                    rx={7}
                    fill="#ffffff"
                    stroke="#d8dee9"
                    strokeWidth={1.2}
                  />
                  {displayLines.map((ln, li) => (
                    <text
                      key={li}
                      x={x}
                      y={
                        displayLines.length === 1
                          ? topHeaderY + 26
                          : topHeaderY + 19 + li * 14
                      }
                      textAnchor="middle"
                      fontSize={11.5}
                      fontWeight={600}
                      fill="#101828"
                      fontFamily="Plus Jakarta Sans, sans-serif"
                    >
                      {truncateText(ln, 22)}
                    </text>
                  ))}
                </g>
              );
            })}

            {/* Messages */}
            {rowPositions
              .filter((r): r is { step: SequenceMessage; y: number } => r.step.kind === 'message')
              .map(({ step, y }, idx) => {
                const x1 = xOf(step.from);
                const x2 = xOf(step.to);
                const isSelf = x1 === x2;
                const midX = isSelf ? x1 + 42 : (x1 + x2) / 2;
                const span = Math.abs(x2 - x1);
                const maxChars = isSelf ? 32 : Math.max(22, Math.floor(span / 6.3));
                const displayLabel = truncateText(step.label, maxChars);
                const stroke = step.dashed ? '#64748b' : '#1d4ed8';
                const marker = step.dashed ? `url(#${markerMutedId})` : `url(#${markerId})`;

                return (
                  <g key={`msg-${idx}`}>
                    {isSelf ? (
                      <path
                        d={`M ${x1} ${y + 8} H ${x1 + 36} V ${y + 24} H ${x1 + 4}`}
                        fill="none"
                        stroke={stroke}
                        strokeWidth={1.4}
                        strokeDasharray={step.dashed ? '4 3' : undefined}
                        markerEnd={marker}
                      />
                    ) : (
                      <line
                        x1={x1}
                        y1={y + 12}
                        x2={x2 > x1 ? x2 - 4 : x2 + 4}
                        y2={y + 12}
                        stroke={stroke}
                        strokeWidth={1.4}
                        strokeDasharray={step.dashed ? '5 3.5' : undefined}
                        markerEnd={marker}
                      />
                    )}
                    <rect
                      x={midX - Math.min(displayLabel.length * 3.15 + 8, span ? span / 2 + 56 : 160)}
                      y={y - 6}
                      width={Math.min(displayLabel.length * 6.3 + 16, span ? span + 112 : 320)}
                      height={16}
                      rx={3}
                      fill={step.depth > 0 ? '#f8fafc' : '#ffffff'}
                    />
                    <text
                      x={midX}
                      y={y + 6}
                      textAnchor="middle"
                      fontSize={11}
                      fontWeight={500}
                      fill={step.dashed ? '#475467' : '#101828'}
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      <title>{step.label}</title>
                      {displayLabel}
                    </text>
                  </g>
                );
              })}
          </svg>
        </div>
      )}
    </div>
  );
}

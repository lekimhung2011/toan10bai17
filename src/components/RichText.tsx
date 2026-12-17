import React from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

export function normalizeTex(tex: string): string {
  return tex.replace(/\\lim(?!\\limits)\s*_/g, '\\lim\\limits_');
}

interface MathProps {
  tex: string;
  display?: boolean;
  className?: string;
}

export const MathExpr: React.FC<MathProps> = ({ tex, display = false, className = '' }) => {
  const normalized = normalizeTex(tex);
  let html = '';
  let hasError = false;

  try {
    html = katex.renderToString(normalized, {
      displayMode: display,
      throwOnError: true,
      strict: false,
    });
  } catch {
    hasError = true;
  }

  if (hasError) {
    return (
      <span className="text-red-500 dark:text-red-400 font-mono text-sm">
        {tex}
      </span>
    );
  }

  if (display) {
    return (
      <div
        className={`my-1.5 w-full overflow-x-auto py-1 ${className}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  // Inline math: plain inline span, NO overflow-hidden/auto, NO inline-block, NO align-middle
  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

export { MathExpr as Math };

const ESC_DOLLAR = '\u0001ESC_DOLLAR\u0001';

function renderInlineSegments(line: string, keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  // Match inline $...$ without crossing newlines
  const regex = /\$([^$\n]+?)\$/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = regex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      const plain = line.slice(lastIndex, match.index).replaceAll(ESC_DOLLAR, '$');
      nodes.push(...renderBoldText(plain, `${keyPrefix}-t-${idx++}`));
    }
    nodes.push(<MathExpr key={`${keyPrefix}-m-${idx++}`} tex={match[1]} display={false} />);
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < line.length) {
    const plain = line.slice(lastIndex).replaceAll(ESC_DOLLAR, '$');
    nodes.push(...renderBoldText(plain, `${keyPrefix}-t-${idx++}`));
  }

  return nodes;
}

function renderBoldText(text: string, keyPrefix: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={`${keyPrefix}-b-${i}`} className="font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={`${keyPrefix}-p-${i}`}>{part}</React.Fragment>;
  });
}

function parseTableRow(line: string): string[] {
  let trimmed = line.trim();
  if (trimmed.startsWith('|')) trimmed = trimmed.slice(1);
  if (trimmed.endsWith('|')) trimmed = trimmed.slice(0, -1);
  return trimmed.split('|').map((c) => c.trim());
}

function isMarkdownSeparatorRow(line: string): boolean {
  return /^\|[\s\-:|]+\|$/.test(line.trim());
}

interface RichTextProps {
  text: string;
  className?: string;
}

export const RichText: React.FC<RichTextProps> = ({ text, className = '' }) => {
  if (!text) return null;

  // 1. Protect escaped \$
  const protectedDollars = text.replace(/\\\$/g, ESC_DOLLAR);

  // 2. Extract $$...$$ block math
  const blockMaths: string[] = [];
  const withBlockPlaceholders = protectedDollars.replace(/\$\$([\s\S]+?)\$\$/g, (_m, tex: string) => {
    const token = `\u0002BLOCK_MATH_${blockMaths.length}\u0002`;
    blockMaths.push(tex.trim());
    return `\n${token}\n`;
  });

  // 3. Split by lines and group tables
  const rawLines = withBlockPlaceholders.split('\n');
  const blocks: Array<
    | { type: 'table'; rows: string[][] }
    | { type: 'blockMath'; tex: string }
    | { type: 'line'; text: string }
  > = [];

  let i = 0;
  while (i < rawLines.length) {
    const trimmed = rawLines[i].trim();
    if (trimmed.startsWith('|') && trimmed.includes('|', 1)) {
      const tableRows: string[][] = [];
      while (i < rawLines.length && rawLines[i].trim().startsWith('|')) {
        const rowLine = rawLines[i].trim();
        if (!isMarkdownSeparatorRow(rowLine)) {
          tableRows.push(parseTableRow(rowLine));
        }
        i++;
      }
      if (tableRows.length > 0) {
        blocks.push({ type: 'table', rows: tableRows });
      }
      continue;
    }

    const blockMatch = /^\u0002BLOCK_MATH_(\d+)\u0002$/.exec(trimmed);
    if (blockMatch) {
      blocks.push({ type: 'blockMath', tex: blockMaths[Number(blockMatch[1])] });
      i++;
      continue;
    }

    if (trimmed.length > 0) {
      blocks.push({ type: 'line', text: rawLines[i] });
    }
    i++;
  }

  return (
    <div className={`space-y-2 leading-[1.7] ${className}`}>
      {blocks.map((block, bIdx) => {
        if (block.type === 'blockMath') {
          return <MathExpr key={`bm-${bIdx}`} tex={block.tex} display={true} />;
        }

        if (block.type === 'table') {
          const [headerRow, ...bodyRows] = block.rows;
          return (
            <div
              key={`tbl-${bIdx}`}
              className="my-2 w-full overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            >
              <table className="min-w-full border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-100/80 dark:bg-slate-800/80">
                    {headerRow.map((cell, cIdx) => (
                      <th
                        key={`th-${cIdx}`}
                        className="px-3 py-2 text-center font-semibold text-slate-800 dark:text-slate-100 border-b border-r last:border-r-0 border-slate-200 dark:border-slate-700 whitespace-nowrap leading-[1.6]"
                      >
                        {renderInlineSegments(cell, `th-${bIdx}-${cIdx}`)}
                      </th>
                    ))}
                  </tr>
                </thead>
                {bodyRows.length > 0 && (
                  <tbody>
                    {bodyRows.map((row, rIdx) => (
                      <tr
                        key={`tr-${rIdx}`}
                        className="border-b last:border-b-0 border-slate-200 dark:border-slate-700"
                      >
                        {row.map((cell, cIdx) => (
                          <td
                            key={`td-${cIdx}`}
                            className="px-3 py-2 text-center text-slate-700 dark:text-slate-200 border-r last:border-r-0 border-slate-200 dark:border-slate-700 whitespace-nowrap leading-[1.6]"
                          >
                            {renderInlineSegments(cell, `td-${bIdx}-${rIdx}-${cIdx}`)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                )}
              </table>
            </div>
          );
        }

        // Check inline block math tokens inside a line if any remained
        const lineText = block.text;
        return (
          <p key={`ln-${bIdx}`} className="leading-[1.7] break-words">
            {renderInlineSegments(lineText, `ln-${bIdx}`)}
          </p>
        );
      })}
    </div>
  );
};

import type { ReactNode } from "react";

/** **bold** and `code`, and nothing else. */
function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*\n]+\*\*|`[^`\n]+`)/g).map((part, i) => {
    if (part.length > 4 && part.startsWith("**") && part.endsWith("**")) return <strong key={i} className="font-medium text-foreground">{part.slice(2, -2)}</strong>;
    if (part.length > 2 && part.startsWith("`") && part.endsWith("`")) return <code key={i} className="rounded bg-surface-2 px-1 py-0.5 font-mono text-[0.9em]">{part.slice(1, -1)}</code>;
    return part;
  });
}

/**
 * Shows an answer's small subset of Markdown. It builds React elements from
 * plain strings, so HTML in an answer appears as text and can never run.
 */
export function RichText({ text }: { text: string }) {
  const blocks: { list: boolean; lines: string[] }[] = [];
  for (const line of text.split("\n")) {
    const item = /^\s*(?:[-*•]|\d+\.)\s+(.*)$/.exec(line);
    const last = blocks.at(-1);
    if (!line.trim()) blocks.push({ list: false, lines: [] });
    else if (item && last?.list) last.lines.push(item[1]);
    else if (item) blocks.push({ list: true, lines: [item[1]] });
    else if (last && !last.list && last.lines.length) last.lines.push(line);
    else blocks.push({ list: false, lines: [line.replace(/^#+\s*/, "")] });
  }
  return (
    <div className="space-y-2.5 leading-6 [overflow-wrap:anywhere]">
      {blocks
        .filter((block) => block.lines.length)
        .map((block, i) =>
          block.list ? (
            <ul key={i} className="space-y-1.5">
              {block.lines.map((line, k) => (
                <li key={k} className="border-l border-line-strong pl-3">
                  {inline(line)}
                </li>
              ))}
            </ul>
          ) : (
            <p key={i}>{inline(block.lines.join(" "))}</p>
          ),
        )}
    </div>
  );
}

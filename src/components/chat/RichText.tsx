import { Fragment, type ReactNode } from 'react';

type BlockType = 'heading' | 'p' | 'ul' | 'ol';
interface Block {
  type: BlockType;
  lines: string[];
}

/** Soporta lo que produce el prompt: **encabezados**, párrafos y listas simples. */
function parseBlocks(text: string): Block[] {
  const blocks: Block[] = [];
  let open = false; // ¿el último bloque admite más líneas?

  for (const rawLine of text.split('\n')) {
    const line = rawLine.trim();
    if (!line) {
      open = false;
      continue;
    }

    const heading = /^\*\*([^*]+)\*\*:?$/.exec(line);
    if (heading) {
      blocks.push({ type: 'heading', lines: [heading[1]] });
      open = false;
      continue;
    }

    const ul = /^[-*•]\s+(.*)$/.exec(line);
    const ol = /^\d+[.)]\s+(.*)$/.exec(line);
    const type: BlockType = ul ? 'ul' : ol ? 'ol' : 'p';
    const content = ul?.[1] ?? ol?.[1] ?? line;

    const lastBlock = blocks[blocks.length - 1];
    if (open && lastBlock && lastBlock.type === type) {
      lastBlock.lines.push(content);
    } else {
      blocks.push({ type, lines: [content] });
      open = true;
    }
  }
  return blocks;
}

function renderInline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.length > 4 && part.startsWith('**') && part.endsWith('**') ? (
      <strong key={i} className="font-semibold text-white">
        {part.slice(2, -2)}
      </strong>
    ) : (
      part
    ),
  );
}

export function RichText({ text }: { text: string }) {
  const blocks = parseBlocks(text);

  return (
    <div className="font-reading space-y-3 break-words text-[17px] leading-[1.75] text-slate-100 md:space-y-4 md:text-[18px]">
      {blocks.map((block, i) => {
        switch (block.type) {
          case 'heading':
            return (
              <h3 key={i} className="pt-2 font-sans text-sm font-semibold tracking-wide text-blue-300 first:pt-0">
                {block.lines[0]}
              </h3>
            );
          case 'ul':
            return (
              <ul key={i} className="list-disc space-y-1.5 pl-5 marker:text-blue-400">
                {block.lines.map((l, j) => <li key={j}>{renderInline(l)}</li>)}
              </ul>
            );
          case 'ol':
            return (
              <ol key={i} className="list-decimal space-y-1.5 pl-5 marker:text-blue-400">
                {block.lines.map((l, j) => <li key={j}>{renderInline(l)}</li>)}
              </ol>
            );
          default:
            return (
              <p key={i}>
                {block.lines.map((l, j) => (
                  <Fragment key={j}>
                    {j > 0 && <br />}
                    {renderInline(l)}
                  </Fragment>
                ))}
              </p>
            );
        }
      })}
    </div>
  );
}
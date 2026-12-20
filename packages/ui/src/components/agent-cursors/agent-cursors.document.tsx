import { cn } from "@matt-ui/utils";
import type { ReactNode } from "react";
import { SuggestionText } from "./agent-cursors.popups.js";
import type {
  AgentCursorsBaseProps,
  AgentCursorsLabels,
  CursorAgent,
  DocBlock,
  DocSuggestion,
} from "./agent-cursors.types.js";
import { cellTone, cursorBody } from "./agent-cursors.variants.js";

interface ContentProps {
  agents: readonly CursorAgent[];
  suggestions?: readonly DocSuggestion[];
  onAccept: AgentCursorsBaseProps["onAccept"];
  onReject: AgentCursorsBaseProps["onReject"];
  labels: AgentCursorsLabels;
}

interface BlockProps extends ContentProps {
  block: DocBlock;
}

const sourcePart = (text: string, start: number, end: number) => (
  <span data-source={start} key={start}>
    {text.slice(start, end)}
  </span>
);

const orderedEdits = (block: DocBlock, suggestions: ContentProps["suggestions"]) => {
  const edits: DocSuggestion[] = [];
  for (const edit of suggestions ?? []) {
    if (edit.block !== block.id) continue;
    const index = edits.findIndex((other) => other.at > edit.at);
    if (index < 0) edits.push(edit);
    else edits.splice(index, 0, edit);
  }
  return edits;
};

const SourceText = ({ agents, block, suggestions, onAccept, onReject, labels }: BlockProps) => {
  const text = block.text ?? "";
  const edits = orderedEdits(block, suggestions);
  if (!edits.length) return sourcePart(text, 0, text.length);
  let offset = 0;
  const chunks: ReactNode[] = [];
  for (const edit of edits) {
    const end = edit.at + (edit.remove ?? 0);
    if (edit.at < offset || end > text.length || end < edit.at) continue;
    if (edit.at > offset) chunks.push(sourcePart(text, offset, edit.at));
    chunks.push(
      <SuggestionText
        key={"edit:" + edit.id}
        suggestion={edit}
        removed={text.slice(edit.at, end)}
        agent={agents.find((a) => a.id === edit.agent)}
        onAccept={onAccept}
        onReject={onReject}
        labels={labels}
      />,
    );
    offset = end;
  }
  if (offset < text.length) chunks.push(sourcePart(text, offset, text.length));
  return chunks;
};

const imageUrl = (source: string | undefined) => {
  if (!source) return;
  try {
    const url = new URL(source, "https://localhost/");
    if (url.protocol === "https:" || url.protocol === "http:") return source;
  } catch {
    return;
  }
};

const imageWidth = (block: DocBlock) =>
  Math.min(1, Math.max(0, block.width ?? (block.float ? 0.5 : 1)));

const DocumentImage = ({ block, ...props }: BlockProps) => {
  const src = imageUrl(block.src);
  const width = imageWidth(block);
  return (
    <figure
      data-block={block.id}
      className={cn(
        "m-0 mb-4 w-full",
        block.float === "left" && "@min-[520px]:float-left @min-[520px]:mr-6",
        block.float === "right" && "@min-[520px]:float-right @min-[520px]:ml-6",
        "@min-[520px]:w-(--image-width)",
      )}
      style={{ "--image-width": width * 100 + "%" } as React.CSSProperties}
    >
      <div
        data-image=""
        className={cn(
          "overflow-hidden rounded-lg bg-muted",
          block.loading && "motion-safe:animate-pulse",
        )}
        style={{ aspectRatio: block.ratio ?? 2.5 }}
      >
        {src && !block.loading && (
          <img className="block size-full object-cover" src={src} alt={block.alt ?? ""} />
        )}
      </div>
      {block.text && (
        <figcaption className="mt-1 text-xs text-muted-foreground">
          <SourceText block={block} {...props} />
        </figcaption>
      )}
    </figure>
  );
};

const TableRow = ({
  cells,
  header,
  content,
}: {
  cells: readonly DocBlock[];
  header: boolean;
  content: ContentProps;
}) => {
  const Cell = header ? "th" : "td";
  return (
    <tr>
      {cells.map((cell) => (
        <Cell
          key={cell.id}
          data-block={cell.id}
          className={cn(
            "h-10 border-0 border-b border-solid border-border px-1 py-1 text-left @min-[520px]:px-3 @max-[320px]:text-[11px]",
            header ? "text-xs font-medium text-muted-foreground" : "text-[13px]",
          )}
        >
          <span
            className={
              cell.tone
                ? cn(
                    "inline-block max-w-full truncate rounded-md px-1.5 py-0.5 align-middle text-xs font-medium @max-[320px]:px-1 @max-[320px]:text-[11px]",
                    cellTone[cell.tone],
                  )
                : undefined
            }
          >
            <SourceText block={cell} {...content} />
          </span>
        </Cell>
      ))}
    </tr>
  );
};

const DocumentTable = ({ block, ...content }: BlockProps) => {
  const [header, ...rows] = block.rows ?? [];
  if (!header) return null;
  return (
    <div
      data-block={block.id}
      className="mb-4 clear-both overflow-hidden rounded-lg shadow-xs ring-1 ring-border"
    >
      <table className="w-full table-fixed border-collapse leading-5">
        <thead>
          <TableRow header cells={header} content={content} />
        </thead>
        <tbody>
          {rows.map((row) => (
            <TableRow key={row[0]?.id} header={false} cells={row} content={content} />
          ))}
        </tbody>
      </table>
    </div>
  );
};

const DocumentBlock = (props: BlockProps) => {
  const { block } = props;
  const text = <SourceText {...props} />;
  switch (block.kind) {
    case "title":
      return (
        <h2
          data-block={block.id}
          className="m-0 mb-3 text-[21px] leading-7 font-semibold tracking-tight"
        >
          {text}
        </h2>
      );
    case "heading":
      return (
        <h3 data-block={block.id} className="m-0 mt-5 mb-2 clear-both text-[15px] font-semibold">
          {text}
        </h3>
      );
    case "item":
      return (
        <li data-block={block.id} className="my-1">
          {text}
        </li>
      );
    case "code":
      return (
        <pre
          data-block={block.id}
          className="m-0 mb-4 clear-both rounded-lg bg-muted/55 px-3.5 py-3 font-mono text-xs leading-5 whitespace-pre-wrap"
        >
          <code>{text}</code>
        </pre>
      );
    case "image":
      return <DocumentImage {...props} />;
    case "table":
      return <DocumentTable {...props} />;
    default:
      return (
        <p data-block={block.id} className="m-0 mb-4 whitespace-pre-wrap">
          {text}
        </p>
      );
  }
};

export const CursorDocument = ({
  blocks,
  ...content
}: ContentProps & { blocks: readonly DocBlock[] }) => {
  const nodes: ReactNode[] = [];
  let list: ReactNode[] = [];
  for (const [i, block] of blocks.entries()) {
    const node = <DocumentBlock key={block.id} block={block} {...content} />;
    if (block.kind !== "item") {
      nodes.push(node);
      continue;
    }
    list.push(node);
    if (blocks[i + 1]?.kind !== "item") {
      nodes.push(
        <ul key={block.id} className="m-0 mb-4 list-disc pl-5">
          {list}
        </ul>,
      );
      list = [];
    }
  }
  return (
    <div data-slot="cursor-document" className={cursorBody}>
      {nodes}
    </div>
  );
};

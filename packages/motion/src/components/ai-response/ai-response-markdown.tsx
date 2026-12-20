"use client";

/**
 * AiResponse 轻量安全 Markdown 渲染器：零 innerHTML，天然兼容未闭合流式输出。
 */
import type { ReactNode } from "react";
import { MarkdownCodeBlock } from "./ai-response-actions.js";
import { type MarkdownBlock, parseMarkdownBlocks } from "./ai-response-parser.js";
import { isExternalHref, safeHref } from "./ai-response-safe.js";

const INLINE_RE = /(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\)|\*[^*\n]+\*)/g;
const HEADING_TAGS = ["h2", "h3", "h4"] as const;
const HEADING_CLASSES = [
  "mt-6 mb-2.5 text-lg font-semibold tracking-tight text-foreground first:mt-0",
  "mt-5 mb-2 text-[15px] font-semibold tracking-tight text-foreground first:mt-0",
  "mt-4 mb-1.5 text-sm font-semibold tracking-tight text-foreground first:mt-0",
];

const renderLinkToken = (token: string, key: string): ReactNode => {
  const match = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
  if (!match) return token;
  const label = match[1] ?? "";
  const cleaned = safeHref(match[2] ?? "");
  if (!cleaned) return <span key={key}>{label}</span>;
  const external = isExternalHref(cleaned);
  return (
    <a
      key={key}
      href={cleaned}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      className="font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground"
    >
      {label}
    </a>
  );
};

const renderInlineToken = (token: string, key: string): ReactNode => {
  if (token.startsWith("`")) {
    return (
      <code
        key={key}
        className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[12px] text-foreground dark:bg-white/[0.08]"
      >
        {token.slice(1, -1)}
      </code>
    );
  }
  if (token.startsWith("**")) {
    return (
      <strong key={key} className="font-semibold text-foreground">
        {token.slice(2, -2)}
      </strong>
    );
  }
  if (token.startsWith("[")) return renderLinkToken(token, key);
  return (
    <em key={key} className="italic">
      {token.slice(1, -1)}
    </em>
  );
};

const renderInline = (text: string, prefix: string): ReactNode[] => {
  const parts: ReactNode[] = [];
  let lastIndex = 0;
  let idx = 0;
  for (const match of text.matchAll(INLINE_RE)) {
    const start = match.index ?? 0;
    if (start > lastIndex) parts.push(text.slice(lastIndex, start));
    parts.push(renderInlineToken(match[0], `${prefix}-${idx++}`));
    lastIndex = start + match[0].length;
  }
  if (lastIndex < text.length) parts.push(text.slice(lastIndex));
  return parts;
};

const MarkdownTableBlock = ({
  headers,
  rows,
  index,
}: {
  headers: string[];
  rows: string[][];
  index: number;
}) => (
  <div className="my-3.5 overflow-x-auto rounded-lg border border-solid border-border dark:border-white/10">
    <table className="w-full border-collapse text-left text-xs">
      <thead>
        <tr className="border-b border-solid border-border/80 bg-muted/60 dark:border-white/10 dark:bg-white/[0.05]">
          {headers.map((h, hi) => (
            <th key={hi} className="px-3 py-2 font-medium text-foreground">
              {renderInline(h, `th-${index}-${hi}`)}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, ri) => (
          <tr
            key={ri}
            className="border-b border-solid border-border/60 last:border-b-0 dark:border-white/10"
          >
            {row.map((cell, ci) => (
              <td key={ci} className="px-3 py-2 text-muted-foreground">
                {renderInline(cell, `td-${index}-${ri}-${ci}`)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const MarkdownListBlock = ({
  ordered,
  items,
  index,
  caret,
}: {
  ordered: boolean;
  items: string[];
  index: number;
  caret: ReactNode;
}) => {
  const ListTag = ordered ? "ol" : "ul";
  return (
    <ListTag
      className={`my-2.5 space-y-1.5 pl-5 text-sm leading-relaxed text-foreground/90 ${
        ordered ? "list-decimal" : "list-disc"
      }`}
    >
      {items.map((item, j) => (
        <li key={j}>
          {renderInline(item, `l-${index}-${j}`)}
          {j === items.length - 1 ? caret : null}
        </li>
      ))}
    </ListTag>
  );
};

const StreamingCaret = () => (
  <span
    aria-hidden="true"
    className="ml-0.5 inline-block h-[1em] w-[1.5px] animate-pulse rounded-full bg-signal align-[-0.12em] motion-reduce:animate-none"
  />
);

const MarkdownHeadingBlock = ({
  level,
  text,
  index,
  caret,
}: {
  level: number;
  text: string;
  index: number;
  caret: ReactNode;
}) => {
  const Tag = HEADING_TAGS[level - 1] ?? "h4";
  return (
    <Tag className={HEADING_CLASSES[level - 1] ?? HEADING_CLASSES[2]}>
      {renderInline(text, `h-${index}`)}
      {caret}
    </Tag>
  );
};

const MarkdownTextBlock = ({
  quote,
  text,
  index,
  caret,
}: {
  quote?: boolean;
  text: string;
  index: number;
  caret: ReactNode;
}) =>
  quote ? (
    <blockquote className="my-3 border-l-2 border-solid border-border pl-3.5 text-[13px] leading-relaxed text-muted-foreground dark:border-white/20">
      {renderInline(text, `q-${index}`)}
      {caret}
    </blockquote>
  ) : (
    <p className="my-2.5 text-[14.5px] leading-[1.78] text-foreground/92 first:mt-0 last:mb-0">
      {renderInline(text, `p-${index}`)}
      {caret}
    </p>
  );

const renderStructuralBlock = (
  block: MarkdownBlock,
  index: number,
  copyLabel: string,
): ReactNode => {
  if (block.type === "code") {
    return (
      <MarkdownCodeBlock key={index} lang={block.lang} code={block.code} copyLabel={copyLabel} />
    );
  }
  if (block.type === "hr") {
    return (
      <hr
        key={index}
        className="my-4 border-0 border-t border-solid border-border/80 dark:border-white/10"
      />
    );
  }
  if (block.type === "table") {
    return (
      <MarkdownTableBlock key={index} headers={block.headers} rows={block.rows} index={index} />
    );
  }
  return null;
};

const renderBlock = (
  block: MarkdownBlock,
  index: number,
  showCaret: boolean,
  copyLabel: string,
): ReactNode => {
  const structural = renderStructuralBlock(block, index, copyLabel);
  if (structural) return structural;
  const caret = showCaret ? <StreamingCaret /> : null;
  if (block.type === "heading") {
    return (
      <MarkdownHeadingBlock
        key={index}
        level={block.level}
        text={block.text}
        index={index}
        caret={caret}
      />
    );
  }
  if (block.type === "list") {
    return (
      <MarkdownListBlock
        key={index}
        ordered={block.ordered}
        items={block.items}
        index={index}
        caret={caret}
      />
    );
  }
  return (
    <MarkdownTextBlock
      key={index}
      quote={block.type === "quote"}
      text={block.type === "quote" || block.type === "paragraph" ? block.text : ""}
      index={index}
      caret={caret}
    />
  );
};

export const MarkdownStreamView = ({
  content,
  streaming,
  copyCodeLabel,
}: {
  content: string;
  streaming: boolean;
  copyCodeLabel: string;
}) => {
  const blocks = parseMarkdownBlocks(content);
  return (
    <div data-slot="ai-response-markdown">
      {blocks.map((block, index) =>
        renderBlock(block, index, streaming && index === blocks.length - 1, copyCodeLabel),
      )}
    </div>
  );
};

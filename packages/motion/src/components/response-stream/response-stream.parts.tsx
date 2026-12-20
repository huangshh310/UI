import { cn } from "@matt-ui/utils";
import { motion } from "motion/react";
import { Check, Copy, CornerDownRight } from "lucide-react";
import { useState } from "react";
import { parseInlineCode, type StreamBlock } from "./response-stream.parse.js";
import type { ResponseAgent, ResponseStreamLabels } from "./response-stream.types.js";
import {
  streamCodeFrame,
  streamCodePre,
  streamDashedLine,
  streamIconBtn,
} from "./response-stream.variants.js";

function markSeed(id: string) {
  let seed = 0;
  for (let i = 0; i < id.length; i++) seed = Math.imul(31, seed) + id.charCodeAt(i);
  return seed;
}

export function AgentMark({
  agent,
  streaming,
  reduced,
}: {
  agent: ResponseAgent;
  streaming: boolean;
  reduced: boolean;
}) {
  const seed = markSeed(agent.id);
  const animate = streaming && !reduced;
  return (
    <span
      aria-hidden="true"
      className="inline-flex size-4 shrink-0 items-center justify-center text-trail"
      style={agent.color ? { color: agent.color } : undefined}
    >
      <svg width="13" height="13" viewBox="0 0 13 13" fill="currentColor">
        {Array.from({ length: 9 }, (_, i) => {
          const row = Math.floor(i / 3);
          const col = i % 3;
          const base = 0.35 + ((seed >>> (i * 3)) & 7) * 0.09;
          return (
            <motion.rect
              key={i}
              x={col * 5}
              y={row * 5}
              width="3"
              height="3"
              rx="0.6"
              initial={false}
              animate={animate ? { opacity: [base, 1, 0.25, base] } : { opacity: base }}
              transition={
                animate
                  ? {
                      duration: 1.2,
                      repeat: Infinity,
                      ease: "easeInOut",
                      delay: (row + col) * 0.14,
                    }
                  : { duration: 0.18 }
              }
            />
          );
        })}
      </svg>
    </span>
  );
}

function BendDivider({ text, labels }: { text: string; labels: ResponseStreamLabels }) {
  return (
    <div
      data-slot="response-stream-bend"
      className="my-2.5 flex items-center gap-2 text-xs leading-4 text-muted-foreground"
    >
      <span className="inline-flex min-w-0 items-center gap-1.5">
        <CornerDownRight size={12} aria-hidden="true" className="shrink-0" />
        <bdi className="truncate">{labels.bendPrefix(text)}</bdi>
      </span>
      <hr aria-label={labels.bendAriaLabel(text)} className={streamDashedLine} />
    </div>
  );
}

function CodeBlock({
  lang,
  code,
  labels,
}: {
  lang: string;
  code: string;
  labels: ResponseStreamLabels;
}) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    void navigator.clipboard?.writeText(code).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };
  return (
    <div data-slot="response-stream-code" className={streamCodeFrame}>
      <div className="flex h-8 items-center justify-between gap-2 border-0 border-b border-solid border-border px-3 text-xs leading-4 text-muted-foreground">
        <span className="truncate font-mono">{lang || "text"}</span>
        <button
          type="button"
          aria-label={copied ? labels.codeCopied : labels.copyCode}
          onClick={copy}
          className={cn(streamIconBtn, "size-6", copied && "text-trail-strong")}
        >
          {copied ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
        </button>
      </div>
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 代码块滚动区域需要键盘聚焦滚动 */}
      <pre tabIndex={0} className={streamCodePre}>
        <code>{code}</code>
      </pre>
    </div>
  );
}

function InlineContent({
  text,
  streaming,
  reduced,
}: {
  text: string;
  streaming: boolean;
  reduced: boolean;
}) {
  const tokens = parseInlineCode(text);
  const lastIndex = tokens.length - 1;
  return (
    <>
      {tokens.map((token, index) => {
        if (token.kind === "code") {
          return (
            <code
              key={index}
              className="rounded-sm bg-muted px-1 py-px font-mono text-[0.8125rem] leading-5 text-card-foreground"
            >
              {token.value}
            </code>
          );
        }
        if (streaming && !reduced && index === lastIndex) {
          const cut = Math.max(token.value.lastIndexOf(" "), token.value.length - 4, 0);
          const head = token.value.slice(0, cut);
          const tail = token.value.slice(cut);
          return (
            <span key={index}>
              {head}
              <motion.span
                key={`${head.length}-${tail}`}
                initial={{ filter: "blur(3px)" }}
                animate={{ filter: "blur(0px)" }}
                transition={{ duration: 0.18, ease: "easeOut" }}
              >
                {tail}
              </motion.span>
            </span>
          );
        }
        return <span key={index}>{token.value}</span>;
      })}
    </>
  );
}

function StreamCaret({ reduced }: { reduced: boolean }) {
  return (
    <motion.span
      aria-hidden="true"
      className="ms-0.5 inline-block h-[1em] w-[2px] rounded-full bg-trail align-[-0.14em]"
      animate={reduced ? { opacity: 1 } : { opacity: [1, 0.35, 1] }}
      transition={reduced ? undefined : { duration: 1.0, repeat: Infinity, ease: "easeInOut" }}
    />
  );
}

export function StreamBody({
  blocks,
  streaming,
  reduced,
  labels,
}: {
  blocks: readonly StreamBlock[];
  streaming: boolean;
  reduced: boolean;
  labels: ResponseStreamLabels;
}) {
  let lastParagraphIndex = -1;
  for (let i = blocks.length - 1; i >= 0; i--) {
    if (blocks[i]?.kind === "paragraph") {
      lastParagraphIndex = i;
      break;
    }
  }
  if (!blocks.length && streaming) {
    return (
      <p data-slot="response-stream-body" className="m-0 text-sm leading-6 text-card-foreground">
        <StreamCaret reduced={reduced} />
      </p>
    );
  }
  return (
    <div
      data-slot="response-stream-body"
      className="flex flex-col gap-2 text-sm leading-6 text-card-foreground [overflow-wrap:anywhere]"
    >
      {blocks.map((block, index) => {
        if (block.kind === "bend") {
          return <BendDivider key={block.key} text={block.text} labels={labels} />;
        }
        if (block.kind === "code") {
          return <CodeBlock key={block.key} lang={block.lang} code={block.code} labels={labels} />;
        }
        const isTail = streaming && index === lastParagraphIndex;
        return (
          <p key={block.key} className="m-0 whitespace-pre-wrap">
            <InlineContent text={block.text} streaming={isTail} reduced={reduced} />
            {isTail && <StreamCaret reduced={reduced} />}
          </p>
        );
      })}
    </div>
  );
}

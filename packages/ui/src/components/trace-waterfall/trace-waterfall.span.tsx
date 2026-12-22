"use client";

/**
 * TraceWaterfall 的跨度详情：错误、模型 / 成本 / Token 字段与输入输出预览。
 */
import type { TraceView } from "./trace-waterfall.model.js";
import type { TraceWaterfallSpan } from "./trace-waterfall.types.js";

const SpanFacts = ({ span, view }: { span: TraceWaterfallSpan; view: TraceView }) => {
  const { labels } = view;
  return (
    <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[10px]">
      {span.model && (
        <>
          <dt className="m-0 text-muted-foreground">{labels.detailModel}</dt>
          <dd className="m-0 truncate font-mono text-foreground">{span.model}</dd>
        </>
      )}
      {span.cost !== undefined && (
        <>
          <dt className="m-0 text-muted-foreground">{labels.detailCost}</dt>
          <dd className="m-0 font-mono text-foreground tabular-nums">
            {view.formatCost(span.cost)}
          </dd>
        </>
      )}
      {(span.tokensIn !== undefined || span.tokensOut !== undefined) && (
        <>
          <dt className="m-0 text-muted-foreground">{labels.detailTokens}</dt>
          <dd className="m-0 font-mono text-foreground tabular-nums">
            {labels.tokensInOut(span.tokensIn ?? 0, span.tokensOut ?? 0)}
          </dd>
        </>
      )}
      {span.detail && (
        <>
          <dt className="m-0 text-muted-foreground">{labels.detailNote}</dt>
          <dd className="m-0 text-foreground">{span.detail}</dd>
        </>
      )}
    </dl>
  );
};

const SpanIO = ({ span, view }: { span: TraceWaterfallSpan; view: TraceView }) => (
  <div className="overflow-hidden rounded-md bg-zinc-950 text-zinc-100">
    {span.input && (
      <pre className="m-0 overflow-x-auto px-2 py-1.5 font-mono text-[9px] leading-relaxed whitespace-pre-wrap">
        <span className="text-zinc-500">{view.labels.input} · </span>
        {span.input}
      </pre>
    )}
    {span.output && (
      <pre className="m-0 overflow-x-auto border-t border-solid border-white/10 px-2 py-1.5 font-mono text-[9px] leading-relaxed whitespace-pre-wrap">
        <span className="text-zinc-500">{view.labels.output} · </span>
        {span.output}
      </pre>
    )}
  </div>
);

export const SpanDetails = ({
  span,
  open,
  id,
  view,
}: {
  span: TraceWaterfallSpan;
  open: boolean;
  id: string;
  view: TraceView;
}) => (
  <div
    id={id}
    aria-hidden={!open}
    className="grid transition-[grid-template-rows] duration-(--ui-duration-normal) ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
    style={{ gridTemplateRows: open ? "1fr" : "0fr" }}
  >
    <div className="overflow-hidden" inert={!open}>
      <div className="mb-1 ml-6 flex flex-col gap-1.5 rounded-lg border border-solid border-border/60 bg-secondary/30 p-2.5 dark:border-white/8 dark:bg-white/[0.025]">
        {span.error && (
          <p className="m-0 rounded-md bg-palette-red/10 px-2 py-1.5 text-[10px] leading-relaxed text-rose-800 dark:bg-palette-red/14 dark:text-rose-200">
            {span.error}
          </p>
        )}
        <SpanFacts span={span} view={view} />
        {(span.input || span.output) && <SpanIO span={span} view={view} />}
      </div>
    </div>
  </div>
);

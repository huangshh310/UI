import type { ReactNode } from "react";
import { FinderIcon, FolderProgress } from "./agent-finder.art.js";
import { useFinderText } from "./agent-finder.context.js";
import { finderFileType, finderStatus, finderSummary, finderTotals } from "./agent-finder.model.js";
import type { FinderAgent, FinderFile } from "./agent-finder.types.js";

const previewDot = {
  running: "size-1.5 rounded-full bg-primary",
  waiting: "size-1.5 rounded-full bg-warning",
  failed: "size-1.5 rounded-full bg-destructive",
  done: "size-1.5 rounded-full bg-success",
  idle: "hidden",
};

function PreviewStatus({
  status,
  children,
}: {
  status: keyof typeof previewDot;
  children: ReactNode;
}) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span aria-hidden="true" className={previewDot[status]} />
      <span className={status === "failed" ? "text-destructive" : undefined}>{children}</span>
    </span>
  );
}

function ToolResult({ file }: { file: FinderFile }) {
  const { labels } = useFinderText();
  return file.failed ? (
    <PreviewStatus status="failed">{labels.failed}</PreviewStatus>
  ) : (
    <PreviewStatus status="done">{labels.succeeded}</PreviewStatus>
  );
}

function PreviewValue({ logo, children }: { logo?: ReactNode; children: ReactNode }) {
  return (
    <span className="inline-flex min-w-0 items-center gap-1.5">
      {logo != null && (
        <span
          aria-hidden="true"
          className="grid size-3.5 shrink-0 place-items-center overflow-hidden [&>*]:size-full"
        >
          {logo}
        </span>
      )}
      <span className="min-w-0">{children}</span>
    </span>
  );
}

function PreviewRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-2 py-1">
      <dt className="shrink-0 text-muted-foreground">{label}</dt>
      <dd className="m-0 flex min-w-0 justify-end text-right tabular-nums">{children}</dd>
    </div>
  );
}

function AgentDetails({ agent }: { agent: FinderAgent }) {
  const { labels, format } = useFinderText();
  const { failed } = finderTotals([agent]);
  return (
    <>
      <PreviewRow label={labels.statusField}>
        <PreviewStatus status={agent.status ?? "idle"}>{finderStatus(agent, labels)}</PreviewStatus>
      </PreviewRow>
      {agent.model && (
        <PreviewRow label={labels.model}>
          <PreviewValue logo={agent.logo}>{agent.model}</PreviewValue>
        </PreviewRow>
      )}
      {failed > 0 && (
        <PreviewRow label={labels.failedCalls}>
          <PreviewStatus status="failed">{failed}</PreviewStatus>
        </PreviewRow>
      )}
      {agent.tokens != null && (
        <PreviewRow label={labels.tokens}>{format(agent.tokens, "tokens")}</PreviewRow>
      )}
      {agent.cost != null && (
        <PreviewRow label={labels.cost}>{format(agent.cost, "cost")}</PreviewRow>
      )}
      {agent.updated && <PreviewRow label={labels.updated}>{agent.updated}</PreviewRow>}
    </>
  );
}

const scrollablePreview = { tabIndex: 0, role: "group" } as const;
const FileMetadata = ({ file, agent }: { file: FinderFile; agent: FinderAgent }) => {
  const { labels } = useFinderText();
  return (
    <>
      {file.tool && (
        <PreviewRow label={labels.tool}>
          <PreviewValue logo={file.logo}>{file.tool}</PreviewValue>
        </PreviewRow>
      )}
      <PreviewRow label={labels.result}>
        <ToolResult file={file} />
      </PreviewRow>
      {file.duration && <PreviewRow label={labels.duration}>{file.duration}</PreviewRow>}
      <PreviewRow label={labels.caller}>
        <PreviewValue logo={<FinderIcon agent={agent} size={14} />}>{agent.name}</PreviewValue>
      </PreviewRow>
      {file.updated && <PreviewRow label={labels.calledAt}>{file.updated}</PreviewRow>}
    </>
  );
};
const PreviewProgress = ({ agent }: { agent: FinderAgent | undefined }) => (
  <div className="flex h-4 items-center">
    {agent?.status === "running" && <FolderProgress value={agent.progress} preview />}
  </div>
);

export function FinderPreview({
  agent,
  file,
}: {
  agent: FinderAgent;
  file?: FinderFile | undefined;
}) {
  const { labels } = useFinderText();
  const name = file?.name ?? agent.name;
  const description = file ? file.detail : agent.task;
  return (
    <div
      key={JSON.stringify([agent.id, file?.id])}
      {...scrollablePreview}
      aria-label={labels.details(name)}
      className="box-border min-h-0 max-h-[362px] w-full min-w-0 overflow-y-auto overscroll-contain px-4 pt-7 pb-4 text-xs leading-[18px] wrap-anywhere whitespace-normal text-foreground select-text focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      <div className="flex flex-col items-center text-center">
        <FinderIcon agent={agent} file={file} size={76} />
        <PreviewProgress agent={file ? undefined : agent} />
        <p className="m-0 text-sm leading-5 font-semibold">{name}</p>
        <p className="m-0 mt-0.5 leading-4 text-muted-foreground">
          {file
            ? [finderFileType(file, labels), file.size].filter(Boolean).join(" · ")
            : labels.agentKind(finderSummary(agent, labels))}
        </p>
        {description && (
          <p className="m-0 mt-2 leading-4 whitespace-pre-wrap text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      <p className="m-0 mt-4 border-0 border-b border-solid border-border pb-1 text-left font-semibold">
        {file ? labels.toolCalls : labels.info}
      </p>
      <dl className="m-0 pt-0.5 text-left">
        {file ? <FileMetadata file={file} agent={agent} /> : <AgentDetails agent={agent} />}
      </dl>
    </div>
  );
}

export function FileQuickLook({ file }: { file: FinderFile }) {
  const { labels } = useFinderText();
  return (
    <div className="flex max-h-[min(362px,60dvh)] min-h-0 min-w-0 flex-col text-left text-xs leading-[18px] wrap-anywhere whitespace-normal text-foreground select-text">
      <div
        {...scrollablePreview}
        aria-label={labels.requestAndResponse}
        className="min-h-0 overflow-y-auto overscroll-contain p-3.5 focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
      >
        {file.detail && file.response == null && <p className="m-0 mb-3.5">{file.detail}</p>}
        <p className="m-0 mb-1 text-muted-foreground">{labels.request}</p>
        <pre className="m-0 rounded-md bg-muted px-3 py-2.5 font-mono whitespace-pre-wrap">
          {file.request || labels.noRequest}
        </pre>
        <p className="m-0 mt-3.5 mb-1 text-muted-foreground">
          {file.failed ? labels.errorResponse : labels.response}
        </p>
        <pre
          className={
            file.failed
              ? "m-0 rounded-md bg-destructive/5 px-3 py-2.5 font-mono whitespace-pre-wrap text-destructive"
              : "m-0 rounded-md bg-muted px-3 py-2.5 font-mono whitespace-pre-wrap"
          }
        >
          {file.response || labels.noResponse}
        </pre>
      </div>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 border-0 border-t border-solid border-border px-3.5 py-2">
        {file.tool && <PreviewValue logo={file.logo}>{file.tool}</PreviewValue>}
        {file.duration && (
          <span className="text-muted-foreground tabular-nums">{file.duration}</span>
        )}
        <span className="ml-auto flex">
          <ToolResult file={file} />
        </span>
      </div>
    </div>
  );
}

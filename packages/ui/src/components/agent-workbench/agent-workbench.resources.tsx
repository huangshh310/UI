import { cn } from "@matt-ui/utils";
import { File } from "lucide-react";
import {
  BenchBadge,
  BenchFolder,
  BenchLogo,
  BenchMore,
  BenchPopup,
  useBench,
} from "./agent-workbench.detail.js";
import type {
  AgentWorkbenchBaseProps,
  AgentWorkbenchLabels,
  WorkbenchFile,
  WorkbenchStep,
  WorkbenchTool,
} from "./agent-workbench.types.js";
import { benchCard } from "./agent-workbench.variants.js";

type OpenFile = AgentWorkbenchBaseProps["onOpenFile"];
type OpenTool = AgentWorkbenchBaseProps["onOpenTool"];

interface BenchFileRowProps {
  file: WorkbenchFile;
  active: boolean;
  onOpenFile: OpenFile;
}
function BenchFileRow({ file, active, onOpenFile }: BenchFileRowProps) {
  const { labels } = useBench();
  const logo = file.logo ?? <File />;
  return (
    <div
      className={cn(
        "relative flex h-7 items-center gap-2 rounded-md px-1",
        active && "bg-foreground/5",
      )}
      data-reading={active || undefined}
    >
      <span aria-hidden className="grid size-4 shrink-0 place-items-center [&_svg]:size-4">
        {logo}
      </span>
      <bdi className="min-w-0 flex-1 truncate">{file.name}</bdi>
      <span className="max-w-1/3 truncate text-xs text-muted-foreground">{file.meta}</span>
      <BenchPopup
        id={`file:${file.id}`}
        name={file.name}
        subtitle={file.meta}
        logo={logo}
        details={file.details}
        badge={active ? <BenchBadge text={labels.reading} /> : null}
        action={onOpenFile && { label: labels.openFile, onAction: () => onOpenFile(file) }}
      />
    </div>
  );
}
export function BenchFiles({
  files,
  reading,
  onOpenFile,
}: {
  files: readonly WorkbenchFile[];
  reading?: string;
  onOpenFile: OpenFile;
}) {
  const { labels } = useBench();
  return (
    <div data-slot="workbench-files" data-bench-node="" className={cn(benchCard, "p-2.5")}>
      <div className="mb-2 flex h-[34px] items-center gap-2 px-1">
        <BenchLogo logo={<BenchFolder />} />
        <div className="leading-4">
          <div className="font-medium">{labels.uploadedFiles}</div>
          <div className="text-xs text-muted-foreground">{labels.fileCount(files.length)}</div>
        </div>
      </div>
      {files.slice(0, 4).map((file) => (
        <BenchFileRow
          key={file.id}
          file={file}
          active={reading === file.id}
          onOpenFile={onOpenFile}
        />
      ))}
      {files.length > 4 && (
        <div className="relative flex h-7 items-center rounded-md px-1">
          <BenchMore kind="files" items={files.slice(4)} />
        </div>
      )}
    </div>
  );
}
interface BenchToolProps {
  tool: WorkbenchTool;
  calls: readonly WorkbenchStep[];
  current?: WorkbenchStep;
  onOpenTool: OpenTool;
}
function BenchCalls({ calls, current }: Pick<BenchToolProps, "calls" | "current">) {
  const { labels } = useBench();
  if (!calls.length) return <span>{labels.notCalled}</span>;
  return (
    <ul className="m-0 grid list-none gap-1.5 p-0">
      {calls.map((step) => (
        <li className="wrap-anywhere" key={step.id}>
          {step.text || (step === current ? labels.processing : labels.completed)}
        </li>
      ))}
    </ul>
  );
}
function toolActivity({ tool, current, calls }: BenchToolProps, labels: AgentWorkbenchLabels) {
  const running = current?.at === tool.id;
  const text = running ? current.text || labels.processing : tool.last || labels.noRecord;
  const idle = calls.length ? labels.used : labels.ready;
  const badge = <BenchBadge busy={running} text={running ? labels.calling : idle} />;
  return { running, text, badge };
}
function BenchTool(props: BenchToolProps) {
  const { tool, calls, current, onOpenTool } = props;
  const { labels } = useBench();
  const { running, text, badge } = toolActivity(props, labels);
  return (
    <div
      data-bench-node=""
      data-bench-tool={tool.id}
      className={cn(benchCard, "px-3.5 py-3", running && "ring-(--wb-blue)/35")}
    >
      <div className="flex h-8 items-start gap-2">
        <BenchLogo logo={tool.logo} />
        <div className="min-w-0 flex-1 leading-4">
          <div className="truncate font-medium">{tool.name}</div>
          <div className="truncate text-xs text-muted-foreground">{tool.scope}</div>
        </div>
        {badge}
      </div>
      <div className="mt-2.5 flex h-5 items-center gap-2 text-xs text-muted-foreground">
        <span className={cn("min-w-0 flex-1 truncate", running && "text-foreground")}>{text}</span>
        {!running && tool.when && <span className="max-w-1/3 truncate">{tool.when}</span>}
      </div>
      <BenchPopup
        id={`tool:${tool.id}`}
        name={tool.name}
        subtitle={tool.scope}
        hint={[tool.name, tool.scope, text].filter(Boolean).join("\n")}
        logo={tool.logo}
        badge={badge}
        details={tool.details}
        action={onOpenTool && { label: labels.openTool, onAction: () => onOpenTool(tool) }}
      >
        <div className="mt-2.5 mb-1 text-muted-foreground">{labels.thisRequest}</div>
        <BenchCalls calls={calls} current={current} />
      </BenchPopup>
    </div>
  );
}
export function BenchTools({
  tools,
  steps,
  current,
  onOpenTool,
}: {
  tools: readonly WorkbenchTool[];
  steps: readonly WorkbenchStep[];
  current?: WorkbenchStep;
  onOpenTool: OpenTool;
}) {
  const extra = tools.length > 4;
  const layout = [
    "",
    "@min-[720px]:max-w-[258px]",
    "@min-[720px]:max-w-[532px] @min-[720px]:grid-cols-2",
    "@min-[720px]:grid-cols-3",
    "@min-[720px]:grid-cols-4",
  ];
  return (
    <div
      className={cn(
        "mx-auto grid w-full min-w-0 grid-cols-1 gap-4",
        layout[Math.min(tools.length, 4)],
      )}
    >
      {tools.slice(0, extra ? 3 : 4).map((tool) => (
        <BenchTool
          key={tool.id}
          tool={tool}
          calls={steps.filter((s) => s.at === tool.id)}
          current={current}
          onOpenTool={onOpenTool}
        />
      ))}
      {extra && (
        <div
          data-bench-node=""
          data-bench-tool="more:tools"
          className={cn(benchCard, "grid min-h-[86px] place-items-center")}
        >
          <BenchMore kind="tools" items={tools.slice(3)} />
        </div>
      )}
    </div>
  );
}

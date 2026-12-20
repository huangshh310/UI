import { Popover } from "@base-ui/react/popover";
import { cn } from "@matt-ui/utils";
import { File, Folder, LoaderCircle, Wrench } from "lucide-react";
import { createContext, useContext, type ReactNode } from "react";
import { Button } from "../button/index.js";
import type {
  AgentWorkbenchLabels,
  WorkbenchDetail,
  WorkbenchSelection,
} from "./agent-workbench.types.js";
import { benchInset, benchPanel, benchTrigger } from "./agent-workbench.variants.js";

/** 工作台共享上下文：当前打开的详情卡与合并后的文案 */
export interface BenchContextValue {
  selected: WorkbenchSelection;
  select: (id: WorkbenchSelection) => void;
  labels: AgentWorkbenchLabels;
}
export const BenchContext = createContext<BenchContextValue | null>(null);
export const useBench = () => useContext(BenchContext)!;
export function BenchMark({ seed, working }: { seed?: string; working?: boolean }) {
  const pattern = seed
    ? Array.from(seed).reduce((n, c) => (n * 31 + c.charCodeAt(0)) & 511, 0) | 341
    : 511;
  return (
    <svg
      aria-hidden
      viewBox="0 0 15 15"
      fill="currentColor"
      className={cn("size-4 shrink-0", seed && "text-(--wb-blue)")}
      data-slot={working ? "workbench-working" : "workbench-mark"}
    >
      {Array.from({ length: 9 }, (_, i) => (
        <rect
          key={i}
          x={1 + (i % 3) * 5}
          y={1 + Math.floor(i / 3) * 5}
          width={3}
          height={3}
          rx={0.5}
          opacity={pattern & (1 << i) ? 1 : 0.28}
        />
      ))}
    </svg>
  );
}
export function BenchFolder() {
  return (
    <Folder
      aria-hidden
      size={18}
      strokeWidth={1.5}
      className="fill-(--wb-blue)/50 text-(--wb-blue)"
    />
  );
}
export function BenchLogo({ logo }: { logo: ReactNode }) {
  return (
    <span
      aria-hidden
      className="inline-grid size-7 shrink-0 place-items-center rounded-lg bg-card shadow-xs ring-1 ring-border [&_svg]:size-[18px]"
    >
      {logo ?? <Wrench size={16} />}
    </span>
  );
}
export function BenchBadge({ text, busy }: { text: string; busy?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] leading-4 font-medium",
        busy ? "bg-(--wb-blue)/5 text-(--wb-blue)" : "bg-muted text-muted-foreground",
      )}
    >
      {busy && <LoaderCircle aria-hidden size={11} data-slot="workbench-spin" />}
      {text}
    </span>
  );
}
export function BenchFacts({ details }: { details?: readonly WorkbenchDetail[] }) {
  if (!details?.length) return null;
  return (
    <dl className={cn(benchInset, "m-0 mt-2 grid gap-2 px-2.5 py-2 text-xs wrap-anywhere")}>
      {details.map(({ label, value }) => (
        <div className="flex justify-between gap-2" key={label}>
          <dt className="shrink-0 text-muted-foreground">{label}</dt>
          <dd className="m-0 text-right">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
interface BenchPopupProps {
  id: string;
  name: string;
  logo: ReactNode;
  subtitle?: string;
  hint?: string;
  badge?: ReactNode;
  details?: readonly WorkbenchDetail[];
  /** 详情卡底部的业务动作；未提供时不渲染 */
  action?: { label: string; onAction: () => void };
  children?: ReactNode;
}
function BenchPopupAction({ action }: Pick<BenchPopupProps, "action">) {
  const { select } = useBench();
  if (!action) return null;
  return (
    <Button
      variant="outline"
      size="sm"
      className="mt-2.5 w-full"
      data-slot="workbench-action"
      onClick={() => {
        action.onAction();
        select(null);
      }}
    >
      {action.label}
    </Button>
  );
}
export function BenchPopup(props: BenchPopupProps) {
  const { id, name, logo, subtitle, badge, details, children, hint, action } = props;
  const { selected, select, labels } = useBench();
  return (
    <Popover.Root open={selected === id} onOpenChange={(open) => select(open ? id : null)}>
      <Popover.Trigger
        className={benchTrigger}
        aria-label={labels.details(name)}
        title={hint ?? name}
      />
      <Popover.Portal>
        <Popover.Positioner className="z-(--ui-z-popover)" sideOffset={8} collisionPadding={8}>
          <Popover.Popup
            className={benchPanel}
            data-slot="workbench-detail"
            initialFocus={(kind) => kind === "keyboard"}
          >
            <div className="flex items-center gap-2">
              <BenchLogo logo={logo} />
              <div className="min-w-0 flex-1">
                <Popover.Title className="m-0 text-[13px] leading-4 font-medium wrap-anywhere">
                  {name}
                </Popover.Title>
                {subtitle && <div className="text-muted-foreground wrap-anywhere">{subtitle}</div>}
              </div>
              {badge}
            </div>
            <BenchFacts details={details} />
            {children}
            <BenchPopupAction action={action} />
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
export function BenchMore({
  items,
  kind,
}: {
  items: readonly { id: string; name: string; logo?: ReactNode }[];
  kind: "files" | "tools";
}) {
  const { labels } = useBench();
  const files = kind === "files";
  const count = items.length;
  return (
    <>
      <span className="text-xs text-muted-foreground">
        {files ? labels.moreFilesShort(count) : labels.moreToolsShort(count)}
      </span>
      <BenchPopup
        id={`more:${kind}`}
        name={files ? labels.moreFiles(count) : labels.moreTools(count)}
        logo={files ? <BenchFolder /> : <Wrench />}
      >
        <ul className="m-0 mt-2 grid list-none gap-2 p-0">
          {items.map((item) => (
            <li className="flex items-center gap-2 wrap-anywhere" key={item.id}>
              <BenchLogo logo={item.logo ?? <File />} />
              {item.name}
            </li>
          ))}
        </ul>
      </BenchPopup>
    </>
  );
}

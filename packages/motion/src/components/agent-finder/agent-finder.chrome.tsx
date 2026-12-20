import { cn } from "@matt-ui/utils";
import { ChevronLeft, ChevronRight, LayoutGrid, List, Search } from "lucide-react";
import { Fragment, useId } from "react";
import { FinderIcon } from "./agent-finder.art.js";
import { useFinderText } from "./agent-finder.context.js";
import { finderSummary, finderTotals } from "./agent-finder.model.js";
import type { FinderNav } from "./agent-finder.navigation.js";
import type { FinderAgent } from "./agent-finder.types.js";
import { finderButton, finderFocus } from "./agent-finder.variants.js";

interface ChromeProps {
  nav: FinderNav;
  title: string;
  subtitle: string | undefined;
}
interface BarProps extends ChromeProps {
  icons: boolean;
  switchView: (icons: boolean) => void;
  query: string;
  search: (q: string) => void;
}
const ViewSwitch = ({ icons, switchView }: Pick<BarProps, "icons" | "switchView">) => {
  const group = useId();
  const { labels } = useFinderText();
  return (
    <div
      role="radiogroup"
      aria-label={labels.view}
      className="flex h-7 shrink-0 items-center gap-0.5 rounded-lg bg-muted/80 p-0.5"
    >
      {[true, false].map((value) => {
        const Icon = value ? LayoutGrid : List;
        const label = value ? labels.viewIcons : labels.viewList;
        return (
          <label
            key={label}
            title={label}
            className={cn(
              finderButton,
              "relative h-6 min-w-7 has-focus-visible:ring-2 has-focus-visible:ring-ring",
              icons === value && "bg-card text-foreground shadow-sm",
            )}
          >
            <input
              name={group}
              type="radio"
              checked={icons === value}
              aria-label={label}
              className="absolute inset-0 m-0 size-full cursor-pointer opacity-0"
              onChange={() => switchView(value)}
            />
            <Icon aria-hidden="true" className="pointer-events-none" />
          </label>
        );
      })}
    </div>
  );
};

const FinderSearch = ({
  name,
  query,
  search,
}: Pick<BarProps, "query" | "search"> & { name: string }) => {
  const { labels } = useFinderText();
  return (
    <label className="relative flex h-7 w-7 shrink-0 items-center rounded-lg bg-muted/80 text-muted-foreground focus-within:ring-2 focus-within:ring-ring @min-[420px]/finder:w-[118px] @min-[600px]/finder:w-[170px] @max-[420px]/finder:focus-within:absolute @max-[420px]/finder:focus-within:inset-x-2 @max-[420px]/finder:focus-within:w-auto @max-[420px]/finder:focus-within:bg-muted">
      <Search aria-hidden="true" className="pointer-events-none absolute left-2 size-3" />
      <input
        type="search"
        aria-label={labels.searchIn(name)}
        value={query}
        onChange={(e) => search(e.target.value)}
        className="size-full min-w-0 appearance-none border-0 bg-transparent py-0 pr-0 pl-7 font-sans text-xs text-foreground outline-none placeholder:text-muted-foreground"
        placeholder={labels.search}
      />
    </label>
  );
};
export const FinderToolbar = ({
  nav,
  title,
  subtitle,
  icons,
  switchView,
  query,
  search,
}: BarProps) => {
  const name = nav.folder?.name ?? title;
  const { labels } = useFinderText();
  return (
    <div className="flex h-[52px] items-center gap-1 border-0 border-b border-solid border-border bg-muted/15 px-1 @min-[460px]/finder:gap-2 @min-[460px]/finder:px-3">
      <div className="flex">
        <button
          type="button"
          aria-label={labels.back}
          disabled={!nav.back}
          className={cn(finderButton, finderFocus)}
          onClick={() => nav.navigate("back")}
        >
          <ChevronLeft aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label={labels.forward}
          disabled={!nav.forward}
          className={cn(finderButton, finderFocus)}
          onClick={() => nav.navigate("forward")}
        >
          <ChevronRight aria-hidden="true" />
        </button>
      </div>
      <div className="mr-auto min-w-0 flex-1">
        <div
          className="truncate text-[13px] font-semibold leading-5 @min-[400px]/finder:text-sm"
          title={name}
        >
          {name}
        </div>
        <div className="hidden truncate text-[11px] text-muted-foreground @min-[400px]/finder:block">
          {nav.folder ? finderSummary(nav.folder, labels) : subtitle}
        </div>
      </div>
      <ViewSwitch icons={icons} switchView={switchView} />
      <FinderSearch name={name} query={query} search={search} />
    </div>
  );
};

export const FinderFooter = ({
  nav,
  title,
  total,
  running,
}: {
  nav: FinderNav;
  title: string;
  total: number;
  running: number;
}) => {
  const { labels } = useFinderText();
  return (
    <div className="flex h-[26px] items-center gap-1 border-0 border-t border-solid border-border bg-muted/20 px-2 text-[11px] @min-[400px]/finder:px-4">
      <div className="mr-auto flex min-w-0 items-center gap-1">
        {[null, ...nav.path].map((folder, i) => (
          <Fragment key={i}>
            {i > 0 && (
              <ChevronRight aria-hidden="true" className="size-3 shrink-0 text-muted-foreground" />
            )}
            <button
              type="button"
              onClick={() => nav.navigate(i)}
              className={cn(
                finderButton,
                finderFocus,
                "h-5 min-w-0 shrink gap-1 px-0.5 text-[11px] text-foreground [&_svg]:size-3.5",
              )}
            >
              <FinderIcon agent={folder ?? { id: "", name: title }} size={14} />
              <span className="truncate">{folder?.name ?? title}</span>
            </button>
          </Fragment>
        ))}
      </div>
      <span className="shrink-0 text-muted-foreground tabular-nums">
        {labels.itemCount(total)}
        {running > 0 && (
          <span className="hidden @min-[400px]/finder:inline">{labels.runningCount(running)}</span>
        )}
      </span>
    </div>
  );
};

export const RunInfo = ({
  agents,
  title,
  subtitle,
  total,
}: {
  agents: readonly FinderAgent[];
  title: string;
  subtitle: string | undefined;
  total: number;
}) => {
  const { labels, format } = useFinderText();
  const stats = finderTotals(agents);
  const fields = [
    [labels.agents, stats.count],
    [labels.toolCalls, stats.files],
    [labels.failedCalls, stats.failed],
    [labels.tokens, format(stats.tokens, "tokens")],
    [labels.cost, format(stats.cost, "cost")],
  ];
  return (
    <div className="h-full px-4 pt-10 text-center text-muted-foreground">
      <div className="flex justify-center">
        <FinderIcon agent={{ id: "", name: title }} size={76} />
      </div>
      <div className="mt-3 truncate text-sm font-semibold text-foreground">{title}</div>
      <div className="mt-1">{labels.agentCount(total)}</div>
      <div className="mt-2 truncate">{subtitle}</div>
      <div className="mt-3 border-0 border-b border-solid border-border pb-1 text-left font-semibold text-foreground">
        {labels.run}
      </div>
      {fields.map(([label, value]) => (
        <div key={label} className="mt-2 flex justify-between">
          <span>{label}</span>
          <span className="text-foreground tabular-nums">{value}</span>
        </div>
      ))}
    </div>
  );
};

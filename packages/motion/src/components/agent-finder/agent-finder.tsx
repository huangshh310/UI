"use client";

import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import {
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { FinderFooter, FinderToolbar, RunInfo } from "./agent-finder.chrome.js";
import { FinderTextContext, useFinderText, type FinderText } from "./agent-finder.context.js";
import { FinderInspector } from "./agent-finder.dialog.js";
import { ColumnNames, FinderItem } from "./agent-finder.items.js";
import { folderPositions, iconLayout, moveIcon, type FinderPoint } from "./agent-finder.layout.js";
import { useFolderNav, type FinderNav } from "./agent-finder.navigation.js";
import { nativeDivProps, pickInputs } from "./agent-finder.props.js";
import { FinderPreview } from "./agent-finder.preview.js";
import { DEFAULT_AGENT_FINDER_LABELS, formatFinderValue } from "./agent-finder.model.js";
import {
  useControllable,
  useEntries,
  type BrowserInputs,
  type EntryState,
} from "./agent-finder.state.js";
import type {
  AgentFinderBaseProps,
  AgentFinderData,
  AgentFinderLabels,
  AgentFinderProps,
} from "./agent-finder.types.js";
import { agentFinderVariants, finderMotion, finderSelection } from "./agent-finder.variants.js";

type Arrangements = Map<string, Map<string, FinderPoint>>;
interface WindowProps extends BrowserInputs {
  restore: () => boolean;
  folderId: string;
  saved: Arrangements;
  switchView: (icons: boolean) => void;
  search: (text: string) => void;
  title: string;
  /** 非成功态时替代内容区域的状态视图 */
  stateView: ReactNode;
}
const useCanvas = (inputs: WindowProps, state: EntryState) => {
  const { saved, folderId, query, props, nav } = inputs;
  const pane = useRef<HTMLDivElement>(null);
  const [width, resize] = useState(584);
  const [points, save] = useState(() => saved.get(folderId));
  const { restore } = inputs;
  useLayoutEffect(() => {
    if (!restore()) return;
    const target =
      pane.current?.querySelector<HTMLElement>("[data-finder-entry]") ??
      pane.current?.parentElement?.parentElement?.querySelector<HTMLElement>(
        "button:not(:disabled)",
      );
    target?.focus({ preventScroll: true });
  }, [restore]);
  useLayoutEffect(() => {
    const node = pane.current!;
    if (typeof ResizeObserver === "undefined") return;
    const update = () => resize(node.clientWidth);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const layout = iconLayout(state.rows, width, query ? undefined : points);
  const move = (id: string, x: number, y: number) => {
    if (query) return;
    const next = moveIcon(layout, id, x, y);
    save(next);
    saved.set(folderId, next);
    props.onArrange?.(folderPositions(state.rows, next), nav.folder);
  };
  return { pane, layout, move };
};

const ignoreShortcut = (e: KeyboardEvent) =>
  e.defaultPrevented ||
  e.target instanceof HTMLInputElement ||
  !e.currentTarget.contains(e.target as Node);
const folderKey = (e: KeyboardEvent, nav: FinderNav) => {
  if (ignoreShortcut(e)) return;
  const command = e.getModifierState("Meta") || e.getModifierState("Control");
  if (e.key === "Backspace" || (command && e.key === "ArrowUp")) nav.navigate("up");
  else if (command && e.key === "[") nav.navigate("back");
  else if (command && e.key === "]") nav.navigate("forward");
  else return;
  e.preventDefault();
};

const SidePanel = ({ inputs, state }: { inputs: WindowProps; state: EntryState }) => {
  const { props, nav, title } = inputs;
  const agent = state.current?.agent ?? nav.folder;
  return (
    <div className="hidden h-full min-h-0 w-[220px] shrink-0 border-0 border-l border-solid border-border @min-[800px]/finder:block">
      {agent ? (
        <FinderPreview agent={agent} file={state.current?.file} />
      ) : (
        <RunInfo
          agents={props.agents}
          total={state.rows.length}
          title={title}
          subtitle={props.subtitle}
        />
      )}
    </div>
  );
};

const ItemsPane = ({ inputs, state }: { inputs: WindowProps; state: EntryState }) => {
  const { icons, query, props, nav, title } = inputs;
  const { pane, layout, move } = useCanvas(inputs, state);
  const shortcuts = (event: KeyboardEvent) => folderKey(event, nav);
  const ctx = { state, layout, icons, move, shortcuts };
  const contents = state.rows.map((entry) => (
    <FinderItem key={entry.key} ctx={ctx} entry={entry} mutable={!!props.onAction} />
  ));
  const name = nav.folder?.name ?? title;
  const { labels } = useFinderText();
  return (
    <div
      ref={pane}
      className="@container/files relative h-full min-w-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain"
      onPointerDown={(event) => {
        if (!(event.target as Element).closest("[data-finder-entry]")) state.select(undefined);
      }}
    >
      {state.rows.length === 0 ? (
        <div className="grid h-full place-items-center p-5 text-muted-foreground">
          <span className="max-w-full truncate">{query ? labels.noMatch : labels.folderEmpty}</span>
        </div>
      ) : icons ? (
        <div
          data-finder-items=""
          role={"listbox" as const}
          aria-label={name}
          className="relative min-h-full"
        >
          {contents}
        </div>
      ) : (
        <div className="px-2">
          <table
            role={"treegrid" as const}
            data-finder-items=""
            aria-label={name}
            className="block w-full border-collapse font-sans text-xs"
          >
            <thead className="block">
              <ColumnNames />
            </thead>
            <tbody className="block">{contents}</tbody>
          </table>
        </div>
      )}
    </div>
  );
};

const FinderWindow = (inputs: WindowProps) => {
  const { props, title, nav, icons, switchView, query, search, stateView } = inputs;
  const state = useEntries(inputs);
  const { inspection, rows } = state;
  const inspected = inspection && rows.find((row) => row.key === inspection.key);
  const running = rows.filter(
    (row) => !row.depth && !row.file && row.agent.status === "running",
  ).length;
  return (
    <>
      <FinderToolbar
        nav={nav}
        title={title}
        icons={icons}
        subtitle={props.subtitle}
        switchView={switchView}
        query={query}
        search={(value) => {
          state.select(undefined);
          search(value);
        }}
      />
      <div data-slot="agent-finder-content" className="flex h-[362px] min-w-0">
        {stateView || (
          <>
            <ItemsPane inputs={inputs} state={state} />
            <SidePanel inputs={inputs} state={state} />
          </>
        )}
      </div>
      <FinderFooter
        nav={nav}
        title={title}
        total={rows.filter((row) => !row.depth).length}
        running={running}
      />
      {inspection && inspected && (
        <FinderInspector
          entry={inspected}
          quick={inspection.quick}
          close={() => state.inspect(undefined)}
          returnTo={state.returnTo}
        />
      )}
      <output aria-live="polite" className="sr-only">
        {state.notice}
      </output>
    </>
  );
};

/**
 * AgentFinder：用文件夹浏览使用者提供的多智能体运行记录（data，可经 adapter 转换）。
 * 组件负责导航、视图与搜索、预览、加载 / 空 / 错误状态；业务操作经 onAction 等回调交给使用者。
 */
const EMPTY_AGENTS: AgentFinderData = [];

const useText = ({ labels, formatValue }: AgentFinderBaseProps) =>
  useMemo<FinderText>(
    () => ({
      labels: { ...DEFAULT_AGENT_FINDER_LABELS, ...labels },
      format: formatValue ?? formatFinderValue,
    }),
    [labels, formatValue],
  );

const FinderStateView = ({
  status,
  props,
  labels,
}: {
  status: DataStatus;
  props: AgentFinderBaseProps;
  labels: AgentFinderLabels;
}) => (
  <DataState
    className="flex-1"
    status={status}
    error={props.error}
    onRetry={props.onRetry}
    loadingState={props.loadingState}
    emptyState={props.emptyState}
    errorState={props.errorState}
    labels={labels}
  />
);

export function AgentFinder<TSource = AgentFinderData>(props: AgentFinderProps<TSource>) {
  const agents = useAdaptedData(props) ?? EMPTY_AGENTS;
  const status = resolveDataStatus(props.status, agents.length === 0);
  const text = useText(props);
  const [view, setView] = useControllable(
    props.view,
    props.defaultView ?? "icons",
    props.onViewChange,
  );
  const [saved] = useState<Arrangements>(() => new Map());
  const { nav, query, search, folderId, restore } = useFolderNav(agents, props.onSelect, props);
  return (
    <div
      data-slot="agent-finder"
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={cn("relative", agentFinderVariants, finderSelection, props.className)}
      {...nativeDivProps(props)}
    >
      <FinderTextContext.Provider value={text}>
        <FinderWindow
          key={folderId}
          restore={restore}
          props={pickInputs(agents, props)}
          title={props.title ?? text.labels.agents}
          nav={nav}
          icons={view === "icons"}
          switchView={(icons) => setView(icons ? "icons" : "list")}
          saved={saved}
          query={query}
          search={search}
          folderId={folderId}
          stateView={
            status !== "success" && (
              <FinderStateView status={status} props={props} labels={text.labels} />
            )
          }
        />
      </FinderTextContext.Provider>
      <style>{finderMotion}</style>
    </div>
  );
}

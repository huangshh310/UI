/**
 * Cascader 的面板：搜索输入行、面包屑、层级列表、空态与播报区的装配。
 * 输入框必须渲染在定位器内部——只有这样交互底座才不会用选中值回填它。
 */
import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { cn } from "@matt-ui/utils";
import { ChevronLeft, ChevronRight, LoaderCircle, RotateCw, Search } from "lucide-react";
import { useCallback, useId, useState } from "react";
import { handleCascaderKeyDown, isCascaderRtl } from "./cascader-keys.js";
import { CascaderOptionRow } from "./cascader-option-row.js";
import type { CascaderRuntime } from "./cascader-runtime.js";
import { CASCADER_LIST_HEIGHT_CLASS, cascaderCrumbVariants } from "./cascader.variants.js";
import { CascaderVirtualRows } from "./cascader-virtual.js";

/** 返回上一层按钮：仅在 drill 模式且非根层时出现 */
const BackButton = <T,>({ runtime }: { runtime: CascaderRuntime<T> }) => {
  if (runtime.mode !== "drill" || runtime.path.length === 0) return null;
  return (
    <button
      type="button"
      aria-label={runtime.labels.back}
      onClick={() => runtime.popLevel()}
      className="inline-flex size-5.5 shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring rtl:-scale-x-100"
    >
      <ChevronLeft aria-hidden="true" className="size-3.5" />
    </button>
  );
};

/** 键盘提示的书写方向：弹层内容每次打开重新挂载。
 *  用 ref 回调在挂载瞬间从根元素测量真实方向——这是「挂载时测量」的合法边界，
 *  不走高 lint 禁用的 effect setState */
const useHintDirection = <T,>(runtime: CascaderRuntime<T>) => {
  const [dir, setDir] = useState<"ltr" | "rtl">("ltr");
  const measureRef = useCallback(
    (element: HTMLDivElement | null) => {
      if (!element) return;
      const root = runtime.rootRef?.current;
      if (root) setDir(isCascaderRtl(root) ? "rtl" : "ltr");
    },
    [runtime.rootRef],
  );
  return { dir, measureRef };
};

/** 搜索输入行：层级键盘导航挂在输入框上 */
export const CascaderInputRow = <T,>({ runtime }: { runtime: CascaderRuntime<T> }) => {
  const hintId = useId();
  const { dir, measureRef } = useHintDirection(runtime);
  if (runtime.props.searchable === false) return null;
  const parentLabel =
    runtime.scope === "global"
      ? undefined
      : runtime.levelKey
        ? runtime.index.byValue.get(runtime.levelKey)?.label
        : undefined;
  const placeholder =
    typeof runtime.labels.search === "function"
      ? runtime.labels.search(parentLabel)
      : runtime.labels.search;

  return (
    <div
      ref={measureRef}
      data-slot="cascader-input-row"
      className="flex h-9 shrink-0 items-center gap-1.5 border-0 border-b border-solid border-border/70 px-2.5 dark:border-white/8"
    >
      <BackButton runtime={runtime} />
      <Search aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground/80" />
      <BaseCombobox.Input
        data-slot="cascader-input"
        aria-label={
          typeof runtime.labels.search === "string"
            ? runtime.labels.search
            : runtime.labels.search(parentLabel)
        }
        placeholder={placeholder}
        aria-describedby={hintId}
        onKeyDown={(event) => handleCascaderKeyDown(event, runtime)}
        className="h-full w-full min-w-0 appearance-none border-0 bg-transparent p-0 text-sm text-foreground outline-none placeholder:text-muted-foreground"
      />
      <span id={hintId} className="sr-only">
        {runtime.labels.keyboardHint(runtime.mode, dir)}
      </span>
    </div>
  );
};

/** 面包屑：drill 模式专用，其余模式渲染 null */
export const CascaderBreadcrumbBar = <T,>({ runtime }: { runtime: CascaderRuntime<T> }) => {
  if (runtime.mode !== "drill" || runtime.path.length === 0) return null;
  const chain = runtime.path
    .map((value) => runtime.index.byValue.get(value))
    .filter((node): node is NonNullable<typeof node> => node != null);

  return (
    <nav
      data-slot="cascader-breadcrumb"
      aria-label={`${runtime.labels.breadcrumbLabel}`}
      className="flex shrink-0 items-center gap-1 overflow-x-auto border-0 border-b border-solid border-border/70 px-2.5 py-1.5 text-xs dark:border-white/8"
    >
      <button
        type="button"
        onClick={() => runtime.navigateToDepth(0)}
        className={cascaderCrumbVariants()}
      >
        {runtime.labels.rootLevel}
      </button>
      {chain.map((node, index) => {
        const last = index === chain.length - 1;
        return (
          <span key={node.value} className="flex shrink-0 items-center gap-1">
            <ChevronRight
              aria-hidden="true"
              className="size-3 text-muted-foreground/60 rtl:-scale-x-100"
            />
            {last ? (
              <span aria-current="page" className="max-w-32 truncate font-medium text-foreground">
                {node.label}
              </span>
            ) : (
              <button
                type="button"
                onClick={() => runtime.navigateToDepth(index + 1)}
                className={cascaderCrumbVariants()}
              >
                <span className="truncate">{node.label}</span>
              </button>
            )}
          </span>
        );
      })}
    </nav>
  );
};

/** 加载、失败与空态：三态共用同一个出口 */
export const CascaderEmptyState = <T,>({ runtime }: { runtime: CascaderRuntime<T> }) => {
  const state = runtime.levelState;
  if (state?.loading && runtime.levelRows.length === 0) {
    return (
      <div className="flex items-center justify-center gap-2 px-3 py-5 text-xs text-muted-foreground">
        <LoaderCircle
          aria-hidden="true"
          className="size-3.5 animate-spin motion-reduce:animate-none"
        />
        {runtime.labels.loading}
      </div>
    );
  }
  if (state?.error && runtime.levelRows.length === 0) {
    return (
      <div className="flex items-center justify-center gap-2 px-3 py-5 text-xs text-destructive">
        {runtime.labels.error}
        <button
          type="button"
          onClick={() => runtime.loader.retry(runtime.asyncKey)}
          className="inline-flex cursor-pointer items-center gap-1 rounded border-0 bg-transparent p-0 text-xs font-medium text-foreground underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
        >
          <RotateCw aria-hidden="true" className="size-3" />
          {runtime.labels.retry}
        </button>
      </div>
    );
  }
  return (
    <BaseCombobox.Empty className="px-3 py-5 text-center text-xs text-muted-foreground empty:hidden">
      {runtime.labels.empty}
    </BaseCombobox.Empty>
  );
};

/** 层级列表：drill 层、tree 铺平或搜索命中，共用一套行渲染 */
export const CascaderListBox = <T,>({ runtime }: { runtime: CascaderRuntime<T> }) => {
  const isTree = runtime.mode === "tree";
  const rows = runtime.listItems;
  return (
    <BaseCombobox.List
      data-slot="cascader-list"
      className={cn(
        "p-1 outline-none empty:hidden",
        runtime.props.virtualized
          ? "overflow-hidden"
          : cn("overflow-y-auto overscroll-contain", CASCADER_LIST_HEIGHT_CLASS),
      )}
    >
      {runtime.props.virtualized ? (
        <CascaderVirtualRows runtime={runtime} />
      ) : (
        rows.map((node, rowIndex) => {
          // tree 模式 listItems 与 treeRows 同序同长（useDerivedRows 推导），按下标对位而非逐行查找
          const flat = isTree ? runtime.treeRows[rowIndex] : undefined;
          return (
            <CascaderOptionRow
              key={node.value}
              node={node}
              runtime={runtime}
              depth={flat?.depth}
              expanded={flat?.expanded}
              setSize={flat?.setSize}
              posInSet={flat?.posInSet}
              showPath={runtime.searching && runtime.scope !== "level"}
            />
          );
        })
      )}
    </BaseCombobox.List>
  );
};

/** 面板整体装配：输入行、面包屑、空态、列表、页脚与播报区 */
export const CascaderPanelBody = <T,>({
  runtime,
  footer,
  listContent,
}: {
  runtime: CascaderRuntime<T>;
  footer?: React.ReactNode;
  listContent: React.ReactNode;
}) => (
  <div data-slot="cascader-panel" className="flex min-h-0 flex-col">
    <CascaderInputRow runtime={runtime} />
    <CascaderBreadcrumbBar runtime={runtime} />
    <CascaderEmptyState runtime={runtime} />
    {listContent}
    {footer}
    {/* 面板唯一的实时播报区：层级变化、命中数、拒绝与级联扫入都从这里宣布 */}
    <div data-slot="cascader-status" aria-live="polite" className="sr-only">
      {runtime.announcement}
    </div>
  </div>
);

/**
 * Cascader 的页脚命令区：真正的 role=menu，命令行是 menuitem。
 * 带子菜单的命令行打开一层侧边浮出菜单（只支持一层，刻意如此）。
 * 命令永远不会进入候选环、过滤或选中集。
 */
import { cn } from "@matt-ui/utils";
import { ChevronRight } from "lucide-react";
import { useState } from "react";
import type { CascaderRuntime } from "./cascader-runtime.js";
import type { CascaderActionItem } from "./cascader.types.js";
import { cascaderActionVariants } from "./cascader.variants.js";

/** 命令的稳定 key：显式 value、字符串 label、下标，逐级回退 */
const actionKey = (action: CascaderActionItem, index: number) =>
  action.value ?? (typeof action.label === "string" ? action.label : `action-${index}`);

/** 命令行首的图标槽 */
const ActionIcon = ({ icon }: { icon: CascaderActionItem["icon"] }) =>
  icon ? (
    <span
      aria-hidden="true"
      className="inline-flex size-4 shrink-0 items-center justify-center text-muted-foreground"
    >
      {icon}
    </span>
  ) : null;

/** 子菜单浮出层里的一条命令 */
const FlyoutRow = ({
  action,
  index,
  closePanel,
}: {
  action: CascaderActionItem;
  index: number;
  closePanel: () => void;
}) => (
  <button
    key={actionKey(action, index)}
    type="button"
    role="menuitem"
    aria-disabled={action.disabled || undefined}
    data-disabled={action.disabled || undefined}
    onClick={() => {
      if (action.disabled) return;
      action.onSelect?.();
      closePanel();
    }}
    className={cascaderActionVariants()}
  >
    <ActionIcon icon={action.icon} />
    <span className="truncate">{action.label}</span>
  </button>
);

/** 侧边浮出子菜单：只支持一层，刻意如此 */
const FlyoutMenu = <T,>({
  action,
  runtime,
  closePanel,
}: {
  action: CascaderActionItem;
  runtime: CascaderRuntime<T>;
  closePanel: () => void;
}) => (
  <div
    role="menu"
    aria-label={typeof action.label === "string" ? action.label : runtime.labels.actionsLabel}
    className="absolute top-0 left-full z-10 ml-1 min-w-40 rounded-xl border border-solid border-border/80 bg-popover/96 p-1 shadow-[0_10px_30px_-8px_rgba(0,0,0,0.12)] backdrop-blur-xl dark:border-white/10"
  >
    {(action.items ?? []).map((sub, index) => (
      <FlyoutRow key={actionKey(sub, index)} action={sub} index={index} closePanel={closePanel} />
    ))}
  </div>
);

interface RowProps<T> {
  action: CascaderActionItem;
  index: number;
  runtime: CascaderRuntime<T>;
  openFlyout: string | null;
  setOpenFlyout: (key: string | null) => void;
  closePanel: () => void;
}

/** 单条命令行：叶子命令直接执行，带子菜单的命令行切换浮出层 */
const FooterActionRow = <T,>({
  action,
  index,
  runtime,
  openFlyout,
  setOpenFlyout,
  closePanel,
}: RowProps<T>) => {
  const key = actionKey(action, index);
  const hasSub = Array.isArray(action.items) && action.items.length > 0;
  const flyoutOpen = openFlyout === key;

  const activate = () => {
    if (action.disabled) return;
    // 带子菜单的命令点击只开不关：悬停常常已经先开了，再切一次反而把它关掉
    if (hasSub) {
      setOpenFlyout(key);
      return;
    }
    action.onSelect?.();
    closePanel();
  };

  return (
    <div className="relative">
      <button
        type="button"
        role="menuitem"
        aria-disabled={action.disabled || undefined}
        aria-haspopup={hasSub ? "menu" : undefined}
        aria-expanded={hasSub ? flyoutOpen : undefined}
        data-disabled={action.disabled || undefined}
        onClick={activate}
        onMouseEnter={() => hasSub && setOpenFlyout(key)}
        className={cn(cascaderActionVariants(), hasSub && "justify-between")}
      >
        <span className="flex min-w-0 items-center gap-2">
          <ActionIcon icon={action.icon} />
          <span className="truncate">{action.label}</span>
        </span>
        {hasSub && (
          <ChevronRight
            aria-hidden="true"
            className="size-3.5 shrink-0 text-muted-foreground rtl:-scale-x-100"
          />
        )}
      </button>
      {hasSub && flyoutOpen && (
        <FlyoutMenu action={action} runtime={runtime} closePanel={closePanel} />
      )}
    </div>
  );
};

/** 连续同名单元归并：返回每行是否该带分组标题的标记序列（纯函数，不在渲染期 mutation） */
const groupHeaders = (actions: readonly CascaderActionItem[]): (string | null)[] => {
  let last: string | undefined;
  return actions.map((action) => {
    const header = action.group && action.group !== last ? action.group : null;
    last = action.group;
    return header;
  });
};

/** 页脚命令区整体：无命令时不渲染 */
export const CascaderFooter = <T,>({ runtime }: { runtime: CascaderRuntime<T> }) => {
  const [openFlyout, setOpenFlyout] = useState<string | null>(null);
  const actions = runtime.props.footerActions;
  if (!actions || actions.length === 0) return null;

  const closePanel = () => {
    setOpenFlyout(null);
    if (!runtime.props.inline) runtime.setOpen(false);
  };

  return (
    <div
      data-slot="cascader-footer"
      role="menu"
      aria-label={runtime.labels.actionsLabel}
      className="shrink-0 border-0 border-t border-solid border-border/70 p-1 dark:border-white/8"
    >
      {groupHeaders(actions).map((header, index) => {
        const action = actions[index]!;
        return (
          <div key={actionKey(action, index)}>
            {header && (
              <div className="px-2 pt-1.5 pb-0.5 text-[11px] font-medium tracking-wide text-muted-foreground/80">
                {header}
              </div>
            )}
            <FooterActionRow
              action={action}
              index={index}
              runtime={runtime}
              openFlyout={openFlyout}
              setOpenFlyout={setOpenFlyout}
              closePanel={closePanel}
            />
          </div>
        );
      })}
    </div>
  );
};

"use client";

/**
 * TipsPanel：大卡片中的三列短提示网格，格间靠留白分隔。
 * 每条提示带一个动作按钮，点击后原地转为完成态：按钮变为绿色对勾「已完成」、
 * 文字变淡、标题区计数逐位滚动 +1；全部完成时出现绿色徽章。可选择整体不再显示。
 */
import { cn } from "@matt-ui/utils";
import { Check, X } from "lucide-react";
import { useId, useState } from "react";
import { RollingNumber } from "../rolling-number/index.js";
import type { TipsPanelItem, TipsPanelProps } from "./tips-panel.types.js";
import {
  TIPS_PANEL_FOCUS_RING,
  tipsPanelActionVariants,
  tipsPanelVariants,
} from "./tips-panel.variants.js";

const TipCell = ({
  tip,
  done,
  onAction,
}: {
  tip: TipsPanelItem;
  done: boolean;
  onAction: () => void;
}) => (
  <div
    data-slot="tips-panel-item"
    data-done={done ? "true" : undefined}
    className="flex min-w-0 flex-col gap-2"
  >
    <p
      className={cn(
        "m-0 text-[13px] font-semibold leading-snug text-foreground transition-opacity duration-(--ui-duration-normal) motion-reduce:transition-none",
        done && "opacity-45",
      )}
    >
      {tip.title}
    </p>
    <p
      className={cn(
        "m-0 min-h-10 text-xs leading-relaxed text-muted-foreground transition-opacity duration-(--ui-duration-normal) motion-reduce:transition-none",
        done && "opacity-45",
      )}
    >
      {tip.description}
    </p>
    <button
      type="button"
      disabled={done}
      onClick={onAction}
      className={tipsPanelActionVariants({ tone: tip.actionTone ?? "secondary", done })}
    >
      {done ? (
        <>
          <Check aria-hidden="true" className="size-3.5" strokeWidth={2.5} />
          已完成
        </>
      ) : (
        (tip.actionLabel ?? "试一下")
      )}
    </button>
  </div>
);

const TipsHeader = ({
  title,
  description,
  doneCount,
  total,
}: {
  title: string;
  description?: string;
  doneCount: number;
  total: number;
}) => {
  const allDone = total > 0 && doneCount >= total;
  return (
    <header className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <h2 className="m-0 text-sm font-semibold tracking-tight text-foreground">{title}</h2>
          {allDone && (
            <span className="inline-flex items-center gap-1 rounded-full border border-solid border-success/30 bg-success/10 px-2 py-0.5 text-[10px] font-medium text-success dark:border-success/25 dark:bg-success/12">
              <Check aria-hidden="true" className="size-2.5" strokeWidth={3} />
              全部完成
            </span>
          )}
        </div>
        {description && (
          <p className="m-0 mt-1 text-xs leading-relaxed text-muted-foreground">{description}</p>
        )}
      </div>
      <span
        data-slot="tips-panel-count"
        className="shrink-0 text-xs text-muted-foreground tabular-nums"
      >
        <RollingNumber value={doneCount} />
        <span aria-hidden="true">/{total} 已完成</span>
        <span className="sr-only">
          {doneCount} / {total} 已完成
        </span>
      </span>
    </header>
  );
};

const TipsFooter = ({ onClose }: { onClose: () => void }) => (
  <footer className="mt-5 flex items-center justify-end border-t border-solid border-border/60 pt-3 dark:border-white/8">
    <button
      type="button"
      onClick={onClose}
      className={cn(
        "inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border-0 bg-transparent px-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
        TIPS_PANEL_FOCUS_RING,
      )}
    >
      <X aria-hidden="true" className="size-3" />
      不再显示
    </button>
  </footer>
);

export const TipsPanel = ({
  tips,
  title = "小提示",
  description,
  onAction,
  onClose,
  className,
  ...props
}: TipsPanelProps) => {
  const landmarkId = useId();
  const [doneIds, setDoneIds] = useState<string[]>(() =>
    tips.filter((tip) => tip.done).map((tip) => tip.id),
  );

  const act = (id: string) => {
    if (doneIds.includes(id)) return;
    setDoneIds((prev) => [...prev, id]);
    onAction?.(id);
  };

  return (
    <section
      data-slot="tips-panel"
      aria-label={`${title} ${landmarkId}`}
      className={cn(tipsPanelVariants(), className)}
      {...props}
    >
      <TipsHeader
        title={title}
        description={description}
        doneCount={doneIds.length}
        total={tips.length}
      />
      <TipsGrid tips={tips} doneIds={doneIds} onAction={act} />
      {onClose && <TipsFooter onClose={onClose} />}
    </section>
  );
};

const TipsGrid = ({
  tips,
  doneIds,
  onAction,
}: {
  tips: TipsPanelItem[];
  doneIds: string[];
  onAction: (id: string) => void;
}) => (
  <div
    // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 提示网格需要 group 语义承载名称；fieldset 会引入错误的表单联想
    role="group"
    aria-label="提示列表"
    className="@container mt-5"
  >
    <div className="grid grid-cols-1 gap-x-8 gap-y-6 @sm:grid-cols-2 @lg:grid-cols-3">
      {tips.map((tip) => (
        <TipCell
          key={tip.id}
          tip={tip}
          done={doneIds.includes(tip.id)}
          onAction={() => onAction(tip.id)}
        />
      ))}
    </div>
  </div>
);

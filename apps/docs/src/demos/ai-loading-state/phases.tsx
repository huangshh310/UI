"use client";

/**
 * 示例：AiLoadingState 阶段轮播与完成态——思考阶段自动推进并计时，
 * 完成后像素矩阵让位给对勾与「已思考 N 秒」，随后展开阶段记录；参考 affectUI Thinking Loader。
 */
import { AiLoadingState } from "@matt-ui/ui";
import { Check, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";

const PHASES = ["正在理解问题", "正在检索相关文档", "正在核对类型契约", "正在组织回答"];
const PHASE_LOG = [
  "读取问题：结算链路压测超时",
  "检索：库存分片与事件驱动改造记录",
  "核对：下单服务与库存服务的类型契约",
  "组织：按收益与回滚成本排序建议",
];

const DONE_PILL =
  "inline-flex items-center gap-2 rounded-full border border-solid border-border/90 bg-card/95 px-3.5 py-1.5 font-sans text-[13px] tracking-tight text-foreground shadow-[0_1px_2px_rgba(15,23,42,0.04),0_6px_18px_-10px_rgba(15,23,42,0.14)] backdrop-blur-sm dark:border-white/10 dark:bg-card/85 dark:shadow-[0_6px_20px_-10px_rgba(0,0,0,0.65)]";

/** 完成态复用加载胶囊的尺寸与阴影，把活动指示换成一枚对勾 */
const DonePill = ({ seconds }: { seconds: number }) => (
  <output aria-live="polite" className={DONE_PILL}>
    <span className="inline-flex size-3.5 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white dark:bg-emerald-500">
      <Check aria-hidden="true" className="size-2.5" strokeWidth={3} />
    </span>
    <span>已思考 {seconds.toFixed(1)} 秒</span>
  </output>
);

/** 阶段记录：完成后以 0fr → 1fr 行高过渡展开 */
const PhaseLog = ({ open }: { open: boolean }) => (
  <div
    className="grid transition-[grid-template-rows] duration-(--ui-duration-normal) ease-out motion-reduce:transition-none"
    style={{ gridTemplateRows: open ? "1fr" : "0fr" }}
  >
    <div className="overflow-hidden" aria-hidden={!open}>
      <ol className="m-0 mt-1 flex list-none flex-col gap-1.5 border-l border-solid border-border pl-3 dark:border-white/10">
        {PHASE_LOG.map((entry, index) => (
          <li key={entry} className="font-sans text-[11px] leading-relaxed text-muted-foreground">
            <span className="mr-1.5 font-mono text-[10px] tabular-nums text-muted-foreground">
              0{index + 1}
            </span>
            {entry}
          </li>
        ))}
      </ol>
    </div>
  </div>
);

const DemoButton = ({
  onClick,
  children,
  icon,
}: {
  onClick: () => void;
  children: string;
  icon?: boolean;
}) => (
  <button
    type="button"
    onClick={onClick}
    className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border border-solid border-border bg-card px-2.5 font-sans text-[11px] font-medium text-foreground transition-colors outline-none hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring dark:border-white/12"
  >
    {icon && <RotateCcw aria-hidden="true" className="size-3" />}
    <span>{children}</span>
  </button>
);

const ThinkingChat = ({ done, seconds }: { done: boolean; seconds: number }) => (
  <div className="rounded-xl border border-solid border-border bg-card/60 p-4 dark:border-white/10">
    <div className="flex items-start gap-2.5">
      <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-secondary font-mono text-[9px] font-semibold text-secondary-foreground dark:bg-white/10">
        你
      </span>
      <p className="m-0 pt-0.5 font-sans text-[13px] leading-relaxed text-foreground">
        对比一下库存分片与事件驱动两条改造路径。
      </p>
    </div>
    <div className="mt-3.5 flex items-start gap-2.5">
      <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-foreground font-mono text-[9px] font-semibold text-background">
        AI
      </span>
      <div className="flex min-w-0 flex-col gap-1">
        {done ? (
          <DonePill seconds={seconds} />
        ) : (
          <AiLoadingState variant="pill" size="sm" label="思考中" steps={PHASES} />
        )}
        <PhaseLog open={done} />
      </div>
    </div>
  </div>
);

const RunControls = ({
  done,
  onFinish,
  onReplay,
}: {
  done: boolean;
  onFinish: () => void;
  onReplay: () => void;
}) => (
  <div className="flex items-center gap-2">
    <DemoButton onClick={onReplay} icon>
      重播
    </DemoButton>
    {!done && <DemoButton onClick={onFinish}>立即完成</DemoButton>}
    {done && (
      <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
        阶段 4 / 4 已完成
      </span>
    )}
  </div>
);

/** 一轮思考：7.2 秒后自动完成，重播由父级换 key 整段重建 */
const ThinkingSequence = ({ onReplay }: { onReplay: () => void }) => {
  const [done, setDone] = useState(false);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (done) return;
    const start = performance.now();
    const tick = window.setInterval(() => setSeconds((performance.now() - start) / 1000), 100);
    const finish = window.setTimeout(() => setDone(true), 7200);
    return () => {
      window.clearInterval(tick);
      window.clearTimeout(finish);
    };
  }, [done]);

  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <ThinkingChat done={done} seconds={seconds} />
      <RunControls done={done} onFinish={() => setDone(true)} onReplay={onReplay} />
    </div>
  );
};

export default function AiLoadingStatePhasesDemo() {
  const [runKey, setRunKey] = useState(0);
  return <ThinkingSequence key={runKey} onReplay={() => setRunKey((key) => key + 1)} />;
}

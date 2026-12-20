"use client";

/**
 * 示例：动词×状态矩阵 —— 七种内置动词的进行时/过去时/失败收尾形态对照，
 * 右上角切换中英文案。底部两行计时实时走字（直写 DOM，不重渲染），
 * 「重新运行」把已完成的行拨回 running 观察时态翻转；底部演示经 labels 覆盖动词文案。
 */
import { ToolCallLine, type ToolCallLocale } from "@matt-ui/ui";
import { useState } from "react";
import { JA_VERB_LABELS, VERBS } from "./data";

/** 语言切换芯片组 */
const LocaleSwitch = ({
  locale,
  onPick,
}: {
  locale: ToolCallLocale;
  onPick: (loc: ToolCallLocale) => void;
}) => (
  <div className="flex items-center gap-1.5 self-end">
    {(["en", "zh"] as const).map((loc) => (
      <button
        key={loc}
        type="button"
        aria-pressed={locale === loc}
        onClick={() => onPick(loc)}
        className={`inline-flex h-6 cursor-pointer items-center rounded-full border border-solid px-2.5 font-mono text-[11px] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring ${
          locale === loc
            ? "border-border bg-card text-foreground dark:border-white/12"
            : "border-transparent text-muted-foreground hover:text-foreground"
        }`}
      >
        {loc === "en" ? "EN" : "中文"}
      </button>
    ))}
  </div>
);

/** 动词×状态矩阵：每行一个动词，三列对照 running/done/error 的时态形态 */
const TenseMatrix = ({ locale }: { locale: ToolCallLocale }) => (
  <div className="rounded-xl border border-solid border-border bg-card/60 px-4 py-3 dark:border-white/10">
    <p className="m-0 mb-2 font-mono text-[10px] tracking-wider text-muted-foreground/70 uppercase">
      running · done · error
    </p>
    {VERBS.map(({ verb, object }) => (
      <div key={verb} className="grid grid-cols-3 gap-2">
        <ToolCallLine verb={verb} object={object} status="running" locale={locale} />
        <ToolCallLine verb={verb} object={object} status="done" locale={locale} />
        <ToolCallLine verb={verb} object={object} status="error" locale={locale} />
      </div>
    ))}
  </div>
);

/** 走字计时面板：「重新运行」把行拨回 running 观察时态与扫光翻转 */
const LiveMetaPanel = ({ locale }: { locale: ToolCallLocale }) => {
  const [rerunKey, setRerunKey] = useState(0);
  const [running, setRunning] = useState(false);
  const [startedAt, setStartedAt] = useState(() => Date.now() - 12_000);

  const restart = () => {
    setStartedAt(Date.now());
    setRunning(true);
    setRerunKey((n) => n + 1);
    window.setTimeout(() => setRunning(false), 4000);
  };

  return (
    <div className="rounded-xl border border-solid border-border bg-card/60 px-4 py-3 dark:border-white/10">
      <div className="mb-1 flex items-center justify-between">
        <p className="m-0 font-mono text-[10px] tracking-wider text-muted-foreground/70 uppercase">
          live meta
        </p>
        <button
          type="button"
          onClick={restart}
          className="inline-flex h-6 cursor-pointer items-center rounded-full border border-solid border-border bg-card px-2.5 font-sans text-[11px] font-medium text-foreground transition-colors outline-none hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring dark:border-white/12"
        >
          重新运行
        </button>
      </div>
      {/* key 变化重挂载计时起点；status 翻转时观察动词时态与扫光开关 */}
      <ToolCallLine
        key={rerunKey}
        verb="run"
        object="pnpm test"
        status={running ? "running" : "done"}
        startedAt={startedAt}
        locale={locale}
      />
      <ToolCallLine
        verb="edit"
        object="src/pager.ts"
        status="done"
        meta="3 files"
        locale={locale}
      />
    </div>
  );
};

/** labels 覆盖：使用者提供日文时态表，优先于内置 locale */
const CustomLabelsPanel = () => (
  <div className="rounded-xl border border-solid border-border bg-card/60 px-4 py-3">
    <p className="m-0 mb-2 font-mono text-[10px] tracking-wider text-muted-foreground/70 uppercase">
      custom labels
    </p>
    <ToolCallLine verb="search" object="cursor pagination" status="done" labels={JA_VERB_LABELS} />
    <ToolCallLine verb="run" object="pnpm test" status="error" labels={JA_VERB_LABELS} />
  </div>
);

export default function ToolCallLineBasicDemo() {
  const [locale, setLocale] = useState<ToolCallLocale>("en");
  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <LocaleSwitch locale={locale} onPick={setLocale} />
      <TenseMatrix locale={locale} />
      <LiveMetaPanel locale={locale} />
      <CustomLabelsPanel />
    </div>
  );
}

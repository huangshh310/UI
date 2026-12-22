"use client";

/**
 * 设计规范交互式明细区块：采用 12px 外壳 + 3px 内距 + 9px 同心交替行，
 * 左侧实时呈现色彩/圆角/阴影/间距预览，点击行尾按钮可一键复制 CSS 变量名。
 */
import { Check, Copy } from "lucide-react";
import { useState, type ReactNode } from "react";
import {
  COLOR_GROUPS,
  LAYER_ROWS,
  MOTION_ROWS,
  RADIUS_ROWS,
  SHADOW_ROWS,
  SPACING_ROWS,
  type TokenRowSpec,
} from "./spec-data";

const SWATCH_RENDERERS: Readonly<Record<TokenRowSpec["kind"], (cssVar: string) => ReactNode>> = {
  text: (cssVar) => (
    <span
      aria-hidden="true"
      className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-card text-xs font-semibold shadow-xs"
      style={{ color: `var(${cssVar})` }}
    >
      Aa
    </span>
  ),
  surface: (cssVar) => (
    <span
      aria-hidden="true"
      className="inline-block size-8 shrink-0 rounded-lg shadow-xs"
      style={{ backgroundColor: `var(${cssVar})` }}
    />
  ),
  action: (cssVar) => (
    <span
      aria-hidden="true"
      className="inline-block size-8 shrink-0 rounded-lg shadow-xs"
      style={{ backgroundColor: `var(${cssVar})` }}
    />
  ),
  status: (cssVar) => (
    <span
      aria-hidden="true"
      className="inline-block size-8 shrink-0 rounded-lg shadow-xs"
      style={{ backgroundColor: `var(${cssVar})` }}
    />
  ),
  border: (cssVar) => (
    <span
      aria-hidden="true"
      className="inline-block size-8 shrink-0 rounded-lg bg-card"
      style={{ boxShadow: `inset 0 0 0 2px var(${cssVar})` }}
    />
  ),
  radius: (cssVar) => (
    <span
      aria-hidden="true"
      className="inline-block size-8 shrink-0 bg-card shadow-xs"
      style={{ borderRadius: `var(${cssVar})` }}
    />
  ),
  shadow: (cssVar) => (
    <span
      aria-hidden="true"
      className="inline-block size-8 shrink-0 rounded-lg bg-card"
      style={{ boxShadow: `var(${cssVar})` }}
    />
  ),
  space: (cssVar) => (
    <span className="inline-flex h-8 w-10 shrink-0 items-center" aria-hidden="true">
      <span className="h-3 rounded-[3px] bg-foreground/25" style={{ width: cssVar }} />
    </span>
  ),
  motion: () => (
    <span
      aria-hidden="true"
      className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary font-mono text-[10px] font-semibold text-foreground"
    >
      ms
    </span>
  ),
  z: () => (
    <span
      aria-hidden="true"
      className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary font-mono text-[10px] font-semibold text-foreground"
    >
      Z
    </span>
  ),
};

const TokenSwatch = ({ row }: { row: TokenRowSpec }) => (
  <>{SWATCH_RENDERERS[row.kind](row.cssVar)}</>
);

const CopyVarButton = ({ value }: { value: string }) => {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      return;
    }
  };
  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={`复制 ${value}`}
      title={`复制 ${value}`}
      className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
    >
      {copied ? (
        <Check className="size-3.5 text-success" aria-hidden="true" />
      ) : (
        <Copy className="size-3.5" aria-hidden="true" />
      )}
    </button>
  );
};

const SpecTable = ({ rows }: { rows: readonly TokenRowSpec[] }) => (
  <div className="rounded-xl bg-(--site-surface) p-[3px] shadow-xs">
    {rows.map((row, index) => (
      <div
        key={row.id}
        className={`flex flex-wrap items-center justify-between gap-3 rounded-[9px] px-3 py-2.5 ${
          index % 2 === 1 ? "bg-(--site-stage)" : ""
        }`}
      >
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <TokenSwatch row={row} />
          <div className="min-w-0">
            <p className="m-0 text-[13px] font-medium text-foreground">{row.name}</p>
            <p className="m-0 mt-0.5 truncate font-mono text-[11px] text-muted-foreground">
              {row.cssVar} · {row.note}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="font-mono text-xs text-muted-foreground tabular-nums">
            {row.darkValue ? `${row.lightValue} / ${row.darkValue}` : row.lightValue}
          </span>
          <CopyVarButton value={row.cssVar} />
        </div>
      </div>
    ))}
  </div>
);

const TypographyPreview = () => (
  <div className="grid gap-3 sm:grid-cols-2">
    <div className="rounded-xl bg-(--site-surface) p-5 shadow-xs">
      <p className="m-0 text-xs font-medium text-muted-foreground">
        无衬线正文字体 · --ui-font-sans
      </p>
      <p className="m-0 mt-3 text-2xl font-semibold tracking-tight text-foreground">
        清晰克制的桌面与 Web 排印
      </p>
      <p className="m-0 mt-1.5 text-sm leading-relaxed text-muted-foreground">
        常规 13–14px 桌面密度、标题适度收紧字距，正文与辅助信息保持高对比易读。
      </p>
    </div>
    <div className="rounded-xl bg-(--site-surface) p-5 shadow-xs">
      <p className="m-0 text-xs font-medium text-muted-foreground">等宽数值字体 · --ui-font-mono</p>
      <p className="m-0 mt-3 font-mono text-2xl font-medium text-foreground tabular-nums">
        ¥1,220,480 · 99.4%
      </p>
      <p className="m-0 mt-1.5 font-mono text-xs leading-relaxed text-muted-foreground">
        0123456789 · tabular-nums · 快捷键、金额、代码与时间轴对齐
      </p>
    </div>
  </div>
);

const FocusPreview = () => (
  <div className="flex flex-wrap items-center gap-4 rounded-xl bg-(--site-surface) p-5 shadow-xs">
    <button
      type="button"
      className="h-8 cursor-pointer rounded-lg border-0 bg-primary px-3.5 text-xs font-medium text-primary-foreground outline-2 outline-offset-2 outline-ring"
    >
      主按钮焦点态
    </button>
    <button
      type="button"
      className="h-8 cursor-pointer rounded-lg border-0 bg-card px-3.5 text-xs font-medium text-foreground shadow-xs outline-2 outline-offset-2 outline-ring"
    >
      次按钮焦点态
    </button>
    <p className="m-0 text-xs text-muted-foreground">
      默认采用 2px solid var(--ui-ring) 与 2px 外偏移；滚动容器内部采用 -2px 内偏移避免裁切。
    </p>
  </div>
);

export const DesignSystemSections = () => (
  <div className="flex flex-col gap-12">
    <section id="colors" className="scroll-mt-24 flex flex-col gap-5">
      <div>
        <h2 className="m-0 text-xl font-semibold tracking-tight text-foreground">色彩</h2>
        <p className="m-0 mt-1 text-sm text-muted-foreground">
          纯净中性灰白表面搭配深墨主操作与系统蔚蓝信号色，浅色与深色所有前景/表面对比度均通过 WCAG
          AA。
        </p>
      </div>
      {COLOR_GROUPS.map((group) => (
        <div key={group.id} className="flex flex-col gap-2">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="m-0 text-[13px] font-semibold text-foreground">{group.title}</h3>
            <span className="text-xs text-muted-foreground">{group.description}</span>
          </div>
          <SpecTable rows={group.rows} />
        </div>
      ))}
    </section>

    <section id="typography" className="scroll-mt-24 flex flex-col gap-3">
      <h2 className="m-0 text-xl font-semibold tracking-tight text-foreground">排印</h2>
      <TypographyPreview />
    </section>

    <section id="radius" className="scroll-mt-24 flex flex-col gap-3">
      <h2 className="m-0 text-xl font-semibold tracking-tight text-foreground">圆角</h2>
      <SpecTable rows={RADIUS_ROWS} />
    </section>

    <section id="shadows" className="scroll-mt-24 flex flex-col gap-3">
      <h2 className="m-0 text-xl font-semibold tracking-tight text-foreground">阴影</h2>
      <SpecTable rows={SHADOW_ROWS} />
    </section>

    <section id="spacing" className="scroll-mt-24 flex flex-col gap-3">
      <h2 className="m-0 text-xl font-semibold tracking-tight text-foreground">间距</h2>
      <SpecTable rows={SPACING_ROWS} />
    </section>

    <section id="motion" className="scroll-mt-24 flex flex-col gap-3">
      <h2 className="m-0 text-xl font-semibold tracking-tight text-foreground">动效</h2>
      <SpecTable rows={MOTION_ROWS} />
    </section>

    <section id="focus" className="scroll-mt-24 flex flex-col gap-3">
      <h2 className="m-0 text-xl font-semibold tracking-tight text-foreground">焦点</h2>
      <FocusPreview />
    </section>

    <section id="layers" className="scroll-mt-24 flex flex-col gap-3">
      <h2 className="m-0 text-xl font-semibold tracking-tight text-foreground">层级</h2>
      <SpecTable rows={LAYER_ROWS} />
    </section>
  </div>
);

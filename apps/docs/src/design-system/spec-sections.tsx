"use client";

/**
 * 设计规范交互式明细区块：12px 外壳 + 3px 内距 + 9px 同心交替行，
 * 按文字、表面、描边、状态文字/柔和底色与调色板分层呈现，点击行尾可复制变量名。
 */
import { Check, Copy } from "lucide-react";
import { useState, type ReactNode } from "react";
import {
  COLOR_GROUPS,
  CONTROL_HEIGHT_ROWS,
  ICON_SIZE_ROWS,
  LAYER_ROWS,
  MOTION_ROWS,
  RADIUS_ROWS,
  SHADOW_ROWS,
  SPACING_ROWS,
  type TokenRowSpec,
} from "./spec-data";
import { FocusPreview, IconographyPreview, PrimitivesGrid, TypographyPreview } from "./spec-extras";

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
  "on-primary": (cssVar) => (
    <span
      aria-hidden="true"
      className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-xs font-semibold shadow-xs"
      style={{ color: `var(${cssVar})` }}
    >
      Aa
    </span>
  ),
  "status-text": (cssVar) => (
    <span
      aria-hidden="true"
      className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-card text-xs font-semibold shadow-xs"
      style={{ color: `var(${cssVar})` }}
    >
      Aa
    </span>
  ),
  "status-soft": (cssVar) => (
    <span
      aria-hidden="true"
      className="inline-block size-8 shrink-0 rounded-lg border border-border"
      style={{ backgroundColor: `var(${cssVar})` }}
    />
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
  palette: (cssVar) => (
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
      style={{ boxShadow: `inset 0 0 0 1.5px var(${cssVar})` }}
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
    <span className="inline-flex h-8 w-8 shrink-0 items-center" aria-hidden="true">
      <span className="h-3 rounded-[3px] bg-foreground/25" style={{ width: cssVar }} />
    </span>
  ),
  height: (cssVar) => (
    <span className="inline-flex w-10 shrink-0 items-center justify-center" aria-hidden="true">
      <span
        className="inline-flex w-10 items-center justify-center rounded-lg bg-card font-mono text-[10px] text-muted-foreground shadow-xs"
        style={{ height: cssVar }}
      >
        {cssVar}
      </span>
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
      className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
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
          {SWATCH_RENDERERS[row.kind](row.cssVar)}
          <div className="min-w-0">
            <p className="m-0 text-[13px] font-medium text-foreground">{row.name}</p>
            <p className="m-0 mt-0.5 truncate font-mono text-[11px] text-muted-foreground">
              {row.cssVar} · {row.note}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="max-w-[320px] truncate font-mono text-xs text-muted-foreground tabular-nums">
            {row.darkValue ? `${row.lightValue} / ${row.darkValue}` : row.lightValue}
          </span>
          <CopyVarButton value={row.cssVar} />
        </div>
      </div>
    ))}
  </div>
);

const ColorSpecSection = () => (
  <section id="colors" className="scroll-mt-24 flex flex-col gap-5">
    <div>
      <h2 className="m-0 text-xl font-semibold tracking-tight text-foreground">色彩</h2>
      <p className="m-0 mt-1 text-sm text-muted-foreground">
        三层色彩体系：中性灰白表面建立层次，语义文字与柔和浅底分离保障通透与 WCAG AA，9
        色调色板专用于状态点与图表。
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
);

export const DesignSystemSections = () => (
  <div className="flex flex-col gap-12">
    <ColorSpecSection />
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
    <section id="spacing" className="scroll-mt-24 flex flex-col gap-4">
      <h2 className="m-0 text-xl font-semibold tracking-tight text-foreground">间距与控件高度</h2>
      <SpecTable rows={SPACING_ROWS} />
      <SpecTable rows={CONTROL_HEIGHT_ROWS} />
    </section>
    <section id="motion" className="scroll-mt-24 flex flex-col gap-3">
      <h2 className="m-0 text-xl font-semibold tracking-tight text-foreground">动效</h2>
      <SpecTable rows={MOTION_ROWS} />
    </section>
    <section id="iconography" className="scroll-mt-24 flex flex-col gap-3">
      <h2 className="m-0 text-xl font-semibold tracking-tight text-foreground">图标</h2>
      <IconographyPreview />
      <SpecTable rows={ICON_SIZE_ROWS} />
    </section>
    <section id="focus" className="scroll-mt-24 flex flex-col gap-3">
      <h2 className="m-0 text-xl font-semibold tracking-tight text-foreground">焦点</h2>
      <FocusPreview />
    </section>
    <section id="layers" className="scroll-mt-24 flex flex-col gap-3">
      <h2 className="m-0 text-xl font-semibold tracking-tight text-foreground">层级</h2>
      <SpecTable rows={LAYER_ROWS} />
    </section>
    <PrimitivesGrid />
  </div>
);

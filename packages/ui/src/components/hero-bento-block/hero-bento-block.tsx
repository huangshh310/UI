"use client";

/**
 * HeroBentoBlock：落地页首屏与 Bento 特性网格区块。
 * 首屏文案由内容槽传入，特性卡与背书成员经 data（可配合 adapter）提供；
 * 组件不内置任何营销文案或示例数据，特性区域支持加载 / 空 / 错误状态，首屏标题区在各状态下保持可见。
 */
import { cn } from "@matt-ui/utils";
import { useId, useMemo } from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import { DEFAULT_HERO_BENTO_BLOCK_LABELS } from "./hero-bento-block.model.js";
import { BentoGrid, HeroHeader } from "./hero-bento-parts.js";
import type { HeroBentoBlockProps, HeroBentoData } from "./hero-bento-block.types.js";
import { heroFrameVariants } from "./hero-bento-block.variants.js";

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeSectionProps<TSource>(props: HeroBentoBlockProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    headline: _headline,
    announcement: _announcement,
    headingAs: _headingAs,
    subheadline: _subheadline,
    socialProof: _socialProof,
    variant: _variant,
    align: _align,
    compact: _compact,
    labels: _labels,
    onPrimaryClick: _onPrimaryClick,
    onSecondaryClick: _onSecondaryClick,
    className: _className,
    ...rest
  } = props;
  return rest;
}

const HeroBackdrop = ({ variant }: { variant: "default" | "spotlight" | "minimal" }) => (
  <div
    aria-hidden="true"
    className={cn(
      "pointer-events-none absolute inset-x-0 top-0 h-44 bg-gradient-to-b to-transparent",
      variant === "spotlight"
        ? "from-signal/[0.07] dark:from-signal/[0.12]"
        : "from-foreground/[0.03] dark:from-white/[0.04]",
    )}
  />
);

function HeroBentoState<TSource>({
  props,
  status,
  labels,
  data,
  variant,
  compact,
}: {
  props: HeroBentoBlockProps<TSource>;
  status: ReturnType<typeof resolveDataStatus>;
  labels: typeof DEFAULT_HERO_BENTO_BLOCK_LABELS;
  data: HeroBentoData | undefined;
  variant: "default" | "spotlight" | "minimal";
  compact: boolean;
}) {
  return (
    <DataState
      status={status}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={labels}
      className="relative z-10"
    >
      {data && <BentoGrid features={data.features} variant={variant} compact={compact} />}
    </DataState>
  );
}

export function HeroBentoBlock<TSource = HeroBentoData>(props: HeroBentoBlockProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !data?.features.length);
  const labels = useMemo(
    () => ({ ...DEFAULT_HERO_BENTO_BLOCK_LABELS, ...props.labels }),
    [props.labels],
  );
  const headingId = useId();
  const variant = props.variant ?? "default";
  const align = props.align ?? "start";
  const compact = props.compact ?? false;

  return (
    <article
      aria-labelledby={headingId}
      aria-busy={status === "loading" || undefined}
      data-slot="hero-bento-block"
      data-variant={variant}
      data-align={align}
      data-status={status}
      className={cn(heroFrameVariants({ variant, compact }), props.className)}
      {...nativeSectionProps(props)}
    >
      <HeroBackdrop variant={variant} />
      <HeroHeader
        headingId={headingId}
        headingAs={props.headingAs ?? "h2"}
        announcement={props.announcement}
        headline={props.headline}
        subheadline={props.subheadline}
        socialProof={props.socialProof}
        members={data?.members}
        variant={variant}
        align={align}
        labels={labels}
        onPrimaryClick={props.onPrimaryClick}
        onSecondaryClick={props.onSecondaryClick}
      />
      <HeroBentoState
        props={props}
        status={status}
        labels={labels}
        data={data}
        variant={variant}
        compact={compact}
      />
    </article>
  );
}

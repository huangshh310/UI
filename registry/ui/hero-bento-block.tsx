// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * HeroBentoBlock：落地页首屏与 Bento 特性网格区块。
 * 首屏文案由内容槽传入，特性卡与背书成员经 data（可配合 adapter）提供；
 * 组件不内置任何营销文案或示例数据，特性区域支持加载 / 空 / 错误状态，首屏标题区在各状态下保持可见。
 */

import { AvatarStack, type AvatarStackItem } from "@/components/ui/avatar-stack";
import { Badge, type BadgeVariant } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { Progress } from "@/components/ui/progress";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { ArrowRight } from "lucide-react";
import { type ComponentProps, type ReactNode, useId, useMemo } from "react";

export const heroFrameVariants = cva(
  "@container relative flex w-full flex-col overflow-hidden rounded-[26px] border border-solid",
  {
    variants: {
      variant: {
        default: "border-border/80 bg-card shadow-xs dark:border-white/10",
        spotlight:
          "border-border/80 bg-card shadow-md dark:border-white/12 dark:shadow-[0_20px_48px_rgba(0,0,0,0.42)]",
        minimal:
          "border-border/75 bg-secondary/25 shadow-none dark:border-white/10 dark:bg-card/80",
      },
      compact: {
        true: "gap-5 p-5 sm:p-6",
        false: "gap-7 p-6 sm:p-8",
      },
    },
    defaultVariants: {
      variant: "default",
      compact: false,
    },
  },
);

export const heroHeaderVariants = cva("relative z-10 flex flex-col gap-4", {
  variants: {
    align: {
      start: "items-start text-left",
      center: "items-center text-center",
    },
  },
  defaultVariants: {
    align: "start",
  },
});

export const heroActionsVariants = cva("flex flex-wrap items-center gap-3 pt-1", {
  variants: {
    align: {
      start: "justify-start",
      center: "justify-center",
    },
  },
  defaultVariants: {
    align: "start",
  },
});

/** 特性卡在宽容器下的列跨度 */
export const heroFeatureSpan = {
  1: "",
  2: "@2xl:col-span-2",
  3: "@2xl:col-span-3",
} as const;
export type HeroBentoVariant = "default" | "spotlight" | "minimal";
export type HeroBentoAlign = "start" | "center";
/** 特性卡在宽容器（@2xl）下横跨的列数 */
export type HeroBentoSpan = 1 | 2 | 3;

/** 特性卡角标 */
export interface HeroBentoBadge {
  label: ReactNode;
  /** 徽章表面，默认 outline */
  variant?: BadgeVariant;
  /** 是否显示状态圆点 */
  dot?: boolean;
}

/** 特性卡中的大号指标读数 */
export interface HeroBentoMetric {
  /** 已格式化的读数，例如 "12ms" */
  value: ReactNode;
  /** 读数下方的说明 */
  label?: ReactNode;
}

/** 特性卡中的进度条 */
export interface HeroBentoProgress {
  value: number;
  max?: number;
  /** 进度条标签（同时作为可访问名称） */
  label: string;
}

/** 单张 Bento 特性卡 */
export interface HeroBentoFeature {
  id: string;
  title: ReactNode;
  description?: ReactNode;
  /** 左上角图标，装饰性，组件自动对辅助技术隐藏 */
  icon?: ReactNode;
  badges?: HeroBentoBadge[];
  metric?: HeroBentoMetric;
  progress?: HeroBentoProgress;
  /** 宽容器下横跨的列数，默认 1 */
  span?: HeroBentoSpan;
}

/** 组件数据模型：Bento 特性卡与背书成员 */
export interface HeroBentoData {
  features: HeroBentoFeature[];
  /** 背书头像；提供时在操作区旁渲染头像叠放 */
  members?: AvatarStackItem[];
}

/** 组件内部生成的文案 */
export interface HeroBentoBlockLabels extends DataStateLabels {
  /** 主按钮文字 */
  primaryAction: string;
  /** 次按钮文字 */
  secondaryAction: string;
}

export interface HeroBentoBlockBaseProps
  extends Omit<ComponentProps<"article">, "children" | "title">, DataStatusProps {
  /** 主标题 */
  headline: ReactNode;
  /** 顶部公告徽章；省略时不渲染 */
  announcement?: ReactNode;
  /** 主标题 HTML 标题层级，默认 h2 */
  headingAs?: "h1" | "h2" | "h3";
  /** 副标题描述 */
  subheadline?: ReactNode;
  /** 头像叠放旁的背书文案 */
  socialProof?: ReactNode;
  /** 视觉风格：标准中性高光、品牌蓝聚光或极简发丝 */
  variant?: HeroBentoVariant;
  /** 首屏文字与操作区对齐方式 */
  align?: HeroBentoAlign;
  /** 紧凑内边距密度 */
  compact?: boolean;
  /** 覆盖组件内部文案 */
  labels?: Partial<HeroBentoBlockLabels>;
  /** 主操作；未提供时不渲染主按钮 */
  onPrimaryClick?: () => void;
  /** 次操作；未提供时不渲染次按钮 */
  onSecondaryClick?: () => void;
}

export type HeroBentoBlockProps<TSource = HeroBentoData> = HeroBentoBlockBaseProps &
  DataSourceProps<HeroBentoData, TSource>;
export const DEFAULT_HERO_BENTO_BLOCK_LABELS: HeroBentoBlockLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无特性内容",
  primaryAction: "开始使用",
  secondaryAction: "了解更多",
};
interface HeroHeaderProps extends Pick<
  HeroBentoBlockBaseProps,
  | "announcement"
  | "headline"
  | "subheadline"
  | "socialProof"
  | "onPrimaryClick"
  | "onSecondaryClick"
> {
  headingId: string;
  headingAs: "h1" | "h2" | "h3";
  variant: HeroBentoVariant;
  align: "start" | "center";
  members?: AvatarStackItem[];
  labels: HeroBentoBlockLabels;
}

const HeroSocialProof = ({
  members,
  socialProof,
}: Pick<HeroHeaderProps, "members" | "socialProof">) => {
  if (!members?.length && socialProof == null) return null;
  return (
    <div data-slot="hero-bento-social-proof" className="flex items-center gap-2.5 pl-1">
      {members?.length ? <AvatarStack items={members} max={4} size="sm" /> : null}
      {socialProof != null && <span className="text-xs text-muted-foreground">{socialProof}</span>}
    </div>
  );
};

const HeroActions = (p: HeroHeaderProps) => {
  const hasProof = Boolean(p.members?.length) || p.socialProof != null;
  if (!p.onPrimaryClick && !p.onSecondaryClick && !hasProof) return null;
  return (
    <div data-slot="hero-bento-actions" className={heroActionsVariants({ align: p.align })}>
      {p.onPrimaryClick && (
        <Button variant="primary" size="lg" radius="pill" onClick={p.onPrimaryClick}>
          <span>{p.labels.primaryAction}</span>
          <ArrowRight aria-hidden="true" className="size-4" />
        </Button>
      )}
      {p.onSecondaryClick && (
        <Button variant="outline" size="lg" radius="pill" onClick={p.onSecondaryClick}>
          {p.labels.secondaryAction}
        </Button>
      )}
      <HeroSocialProof members={p.members} socialProof={p.socialProof} />
    </div>
  );
};

const HeroHeader = (p: HeroHeaderProps) => {
  const Heading = p.headingAs;
  return (
    <div data-slot="hero-bento-header" className={heroHeaderVariants({ align: p.align })}>
      {p.announcement != null && (
        <Badge variant={p.variant === "spotlight" ? "soft" : "secondary"} dot>
          {p.announcement}
        </Badge>
      )}
      <Heading
        id={p.headingId}
        className={cn(
          "m-0 max-w-2xl text-2xl leading-[1.14] font-semibold tracking-[-0.035em] text-foreground sm:text-[34px]",
          p.align === "center" && "mx-auto",
        )}
      >
        {p.headline}
      </Heading>
      {p.subheadline != null && (
        <p
          className={cn(
            "m-0 max-w-xl text-sm leading-relaxed text-muted-foreground",
            p.align === "center" && "mx-auto",
          )}
        >
          {p.subheadline}
        </p>
      )}
      <HeroActions {...p} />
    </div>
  );
};

const FeatureIcon = ({ children }: { children: ReactNode }) => (
  <span
    aria-hidden="true"
    className="inline-flex size-10 shrink-0 items-center justify-center rounded-2xl border border-solid border-border/80 bg-secondary/70 text-foreground shadow-xs dark:border-white/10 dark:bg-white/[0.05] [&_svg]:size-4.5"
  >
    {children}
  </span>
);

const FeatureTop = ({ feature }: { feature: HeroBentoFeature }) => {
  if (!feature.icon && !feature.badges?.length) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      {feature.icon ? <FeatureIcon>{feature.icon}</FeatureIcon> : <span />}
      {feature.badges?.length ? (
        <div className="flex flex-wrap items-center gap-2">
          {feature.badges.map((badge, index) => (
            <Badge key={index} variant={badge.variant ?? "outline"} dot={badge.dot} size="sm">
              {badge.label}
            </Badge>
          ))}
        </div>
      ) : null}
    </div>
  );
};

const FeatureBody = ({ feature }: { feature: HeroBentoFeature }) => (
  <div>
    {feature.metric && (
      <>
        <p className="m-0 font-mono text-3xl font-semibold tracking-tight text-foreground tabular-nums">
          {feature.metric.value}
        </p>
        {feature.metric.label != null && (
          <p className="m-0 mt-1 text-xs text-muted-foreground">{feature.metric.label}</p>
        )}
      </>
    )}
    <p
      data-slot="hero-bento-feature-title"
      className={cn(
        "m-0 text-sm font-semibold tracking-[-0.015em] text-foreground",
        feature.metric && "mt-2",
      )}
    >
      {feature.title}
    </p>
    {feature.description != null && (
      <p className="m-0 mt-1 text-xs leading-relaxed text-muted-foreground">
        {feature.description}
      </p>
    )}
  </div>
);

const FeatureCard = ({
  feature,
  variant,
  compact,
}: {
  feature: HeroBentoFeature;
  variant: HeroBentoVariant;
  compact: boolean;
}) => (
  <SpotlightCard
    data-slot="hero-bento-feature"
    tone={variant === "spotlight" ? "signal" : "neutral"}
    className={cn(
      "flex flex-col justify-between gap-4 border-border/80 dark:border-white/10",
      heroFeatureSpan[feature.span ?? 1],
      compact ? "p-4" : "p-5",
    )}
  >
    <FeatureTop feature={feature} />
    <FeatureBody feature={feature} />
    {feature.progress && (
      <div className="rounded-2xl border border-solid border-border/75 bg-secondary/35 p-3.5 dark:border-white/10 dark:bg-white/[0.03]">
        <Progress
          value={feature.progress.value}
          max={feature.progress.max}
          tone={variant === "spotlight" ? "signal" : "primary"}
          showValue
          label={feature.progress.label}
        />
      </div>
    )}
  </SpotlightCard>
);

const BentoGrid = ({
  features,
  variant,
  compact,
}: {
  features: HeroBentoFeature[];
  variant: HeroBentoVariant;
  compact: boolean;
}) => (
  <div
    data-slot="hero-bento-grid"
    className={cn("relative z-10 grid grid-cols-1 @2xl:grid-cols-3", compact ? "gap-3" : "gap-4")}
  >
    {features.map((feature) => (
      <FeatureCard key={feature.id} feature={feature} variant={variant} compact={compact} />
    ))}
  </div>
);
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

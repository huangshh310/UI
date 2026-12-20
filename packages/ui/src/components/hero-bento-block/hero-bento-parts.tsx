"use client";

/**
 * HeroBentoBlock 的首屏标题区与 Bento 特性网格子组件。
 */
import { cn } from "@matt-ui/utils";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { AvatarStack, type AvatarStackItem } from "../avatar-stack/index.js";
import { Badge } from "../badge/index.js";
import { Button } from "../button/index.js";
import { Progress } from "../progress/index.js";
import { SpotlightCard } from "../spotlight-card/index.js";
import type {
  HeroBentoBlockBaseProps,
  HeroBentoBlockLabels,
  HeroBentoFeature,
  HeroBentoVariant,
} from "./hero-bento-block.types.js";
import {
  heroActionsVariants,
  heroFeatureSpan,
  heroHeaderVariants,
} from "./hero-bento-block.variants.js";

export interface HeroHeaderProps extends Pick<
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

export const HeroHeader = (p: HeroHeaderProps) => {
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

export const BentoGrid = ({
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

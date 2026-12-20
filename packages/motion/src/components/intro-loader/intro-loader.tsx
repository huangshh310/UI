"use client";

/**
 * IntroLoader：品牌/页面首屏入场遮罩。
 * 以编辑器启动序列式的左对齐 kinetic type、分段进度与受控光束呈现，支持跳过与减弱动效即时完成。
 */
import { cn } from "@matt-ui/utils";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import type {
  IntroGreeting,
  IntroLoaderLabels,
  IntroLoaderProps,
  IntroLoaderTone,
  IntroLoaderVariant,
} from "./intro-loader.types.js";
import {
  DEFAULT_INTRO_LOADER_LABELS,
  INTRO_INLINE_CLASS,
  INTRO_PROGRESS_FILL,
  INTRO_SKIP_BUTTON_CLASS,
  INTRO_SURFACE_VARIANT,
} from "./intro-loader.variants.js";

const useIntroTimer = (
  active: boolean,
  durationMs: number,
  count: number,
  onComplete?: () => void,
) => {
  const prefersReduced = useReducedMotion();
  const [step, setStep] = useState(0);
  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (!active) return;
    if (prefersReduced) {
      onCompleteRef.current?.();
      return;
    }
    const intervalMs = Math.max(240, Math.floor(durationMs / Math.max(1, count)));
    const tick = window.setInterval(() => {
      setStep((prev) => (prev + 1 < count ? prev + 1 : prev));
    }, intervalMs);
    const done = window.setTimeout(() => {
      setStep(0);
      onCompleteRef.current?.();
    }, durationMs);
    return () => {
      window.clearInterval(tick);
      window.clearTimeout(done);
    };
  }, [active, durationMs, count, prefersReduced]);

  return active ? Math.min(step, Math.max(0, count - 1)) : 0;
};

const SegmentedProgress = ({
  count,
  step,
  tone,
}: {
  count: number;
  step: number;
  tone: IntroLoaderTone;
}) => (
  <div aria-hidden="true" className="flex items-center gap-1.5">
    {Array.from({ length: count }, (_, index) => (
      <span
        key={index}
        data-slot="intro-progress-segment"
        className="h-1.5 w-7 overflow-hidden rounded-full bg-foreground/12 dark:bg-white/12"
      >
        <span
          className={cn(
            "block h-full w-full origin-left rounded-full transition-transform duration-(--ui-duration-normal) ease-out",
            INTRO_PROGRESS_FILL[tone],
            index <= step ? "scale-x-100" : "scale-x-0",
          )}
        />
      </span>
    ))}
  </div>
);

const AnimatedGreeting = ({ text }: { text: string }) => (
  <div
    data-slot="intro-greeting"
    className="relative z-10 flex min-h-20 items-end overflow-hidden sm:min-h-24"
  >
    <AnimatePresence mode="wait" initial={false}>
      <motion.span
        key={text}
        initial={{ y: "108%", opacity: 0 }}
        animate={{ y: "0%", opacity: 1 }}
        exit={{ y: "-108%", opacity: 0 }}
        transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
        className="block font-sans text-5xl font-semibold tracking-[-0.055em] text-foreground sm:text-6xl"
      >
        {text}
      </motion.span>
    </AnimatePresence>
  </div>
);

interface LoaderCurtainProps {
  current: IntroGreeting;
  step: number;
  total: number;
  fullscreen: boolean;
  skippable: boolean;
  variant: IntroLoaderVariant;
  tone: IntroLoaderTone;
  subtitle?: string;
  labels: IntroLoaderLabels;
  onSkip?: () => void;
  className?: string;
  style?: CSSProperties;
}

const LoaderMeta = ({ lang, tone }: { lang?: string; tone: IntroLoaderTone }) => (
  <div className="relative z-10 mb-6 flex items-center gap-3 font-mono text-[11px] font-medium tracking-[0.08em] text-muted-foreground">
    {lang && <span className={tone === "signal" ? "text-info" : "text-foreground"}>{lang}</span>}
    <span aria-hidden="true" className="h-px min-w-12 flex-1 bg-border/90 dark:bg-white/12" />
  </div>
);

const SpotlightBeam = () => (
  <>
    <span
      aria-hidden="true"
      className="pointer-events-none absolute top-1/2 left-[7%] h-px w-[72%] bg-gradient-to-r from-transparent via-signal/55 to-transparent dark:via-signal/70"
    />
    <span
      aria-hidden="true"
      className="pointer-events-none absolute top-1/2 left-[7%] h-28 w-[72%] -translate-y-1/2 bg-signal/8 blur-2xl dark:bg-signal/14"
    />
  </>
);

const LoaderContent = ({
  current,
  step,
  total,
  tone,
  subtitle,
}: {
  current: IntroGreeting;
  step: number;
  total: number;
  tone: IntroLoaderTone;
  subtitle?: string;
}) => (
  <div className="relative z-10 w-full max-w-2xl px-7 sm:px-10">
    <LoaderMeta lang={current.lang} tone={tone} />
    <AnimatedGreeting text={current.text} />
    <div className="relative z-10 mt-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <SegmentedProgress count={total} step={step} tone={tone} />
      {subtitle && (
        <p className="m-0 max-w-64 text-right font-mono text-[11px] leading-relaxed text-muted-foreground">
          {subtitle}
        </p>
      )}
    </div>
  </div>
);

const LoaderCurtain = ({
  current,
  step,
  total,
  fullscreen,
  skippable,
  variant,
  tone,
  subtitle,
  labels,
  onSkip,
  className,
  style,
}: LoaderCurtainProps) => (
  <motion.div
    data-slot="intro-loader"
    data-variant={variant}
    initial={{ opacity: 1 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    transition={{ duration: 0.28 }}
    className={cn(
      "relative flex flex-col items-center justify-center overflow-hidden",
      INTRO_SURFACE_VARIANT[variant],
      fullscreen ? "fixed inset-0 z-(--ui-z-modal)" : INTRO_INLINE_CLASS,
      className,
    )}
    style={style}
  >
    <output aria-label={labels.loading} data-variant={variant} className="sr-only">
      {labels.progress(step + 1, total)}
    </output>
    {variant === "spotlight" && <SpotlightBeam />}
    <LoaderContent current={current} step={step} total={total} tone={tone} subtitle={subtitle} />
    {skippable && onSkip && (
      <button
        type="button"
        data-slot="intro-loader-skip"
        onClick={onSkip}
        className={INTRO_SKIP_BUTTON_CLASS}
      >
        {labels.skip}
      </button>
    )}
  </motion.div>
);

const useIntroEscape = (active: boolean, skippable: boolean, onComplete?: () => void) => {
  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);
  useEffect(() => {
    if (!active || !skippable) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCompleteRef.current?.();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [active, skippable]);
};

const resolveIntroCore = (props: IntroLoaderProps) => ({
  durationMs: props.durationMs ?? 2400,
  fullscreen: props.fullscreen ?? true,
  skippable: props.skippable ?? true,
});

const resolveIntroVisual = (props: IntroLoaderProps) => ({
  variant: props.variant ?? "default",
  tone: props.tone ?? "neutral",
});

export const IntroLoader = (props: IntroLoaderProps) => {
  const core = resolveIntroCore(props);
  const visual = resolveIntroVisual(props);
  const { greetings, labels: labelsProp } = props;
  const labels = useMemo(() => ({ ...DEFAULT_INTRO_LOADER_LABELS, ...labelsProp }), [labelsProp]);
  const step = useIntroTimer(props.active, core.durationMs, greetings.length, props.onComplete);
  useIntroEscape(props.active, core.skippable, props.onComplete);

  const current = greetings[step] ?? greetings[0];

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {props.active && current && (
          <LoaderCurtain
            current={current}
            step={step}
            total={greetings.length}
            fullscreen={core.fullscreen}
            skippable={core.skippable}
            variant={visual.variant}
            tone={visual.tone}
            subtitle={props.subtitle}
            labels={labels}
            onSkip={props.onComplete}
            className={props.className}
            style={props.style}
          />
        )}
      </AnimatePresence>
    </MotionConfig>
  );
};

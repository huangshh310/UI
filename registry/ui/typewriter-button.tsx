// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * TypewriterButton：点击后把文字逐字重新打出来的按钮。
 *
 * 可访问名称始终是完整的 label，逐字变化的部分对辅助技术隐藏，
 * 屏幕阅读器不会把打字过程读成一串零碎的字符。
 * 按钮的宽度由一份不可见的完整文字撑住，打字过程中不会跳动。
 * 用户要求减少动态效果时光标不闪烁。
 */

import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import { LoaderCircle } from "lucide-react";
import { type ComponentProps, type MouseEvent, useEffect, useMemo, useRef, useState } from "react";

/** 默认文案 */
export const DEFAULT_TYPEWRITER_BUTTON_LABELS: TypewriterButtonLabels = {
  loading: "加载中",
};

const BASE_CLASSES = [
  "m-0 box-border inline-flex shrink-0 cursor-pointer appearance-none items-center justify-center gap-2 border border-solid",
  "font-mono font-medium tracking-[-0.01em] whitespace-nowrap select-none",
  "transition-[background-color,border-color,color,transform,box-shadow] duration-(--ui-duration-fast) ease-out active:scale-[0.98] motion-reduce:active:scale-100",
  "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid",
  "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-45",
  "aria-disabled:cursor-not-allowed aria-disabled:opacity-60",
].join(" ");

export const typewriterButtonVariants = cva(BASE_CLASSES, {
  variants: {
    variant: {
      outline:
        "border-border bg-card text-foreground shadow-xs hover:border-foreground/22 hover:bg-accent/70 dark:bg-card/85 dark:hover:bg-accent",
      primary:
        "border-transparent bg-primary text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_1px_2px_rgba(0,0,0,0.08)] hover:bg-primary/90 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_1px_2px_rgba(0,0,0,0.3)]",
      signal:
        "border-transparent bg-signal text-signal-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_1px_2px_color-mix(in_oklab,var(--color-signal)_30%,transparent)] hover:bg-signal/92",
      terminal:
        "border-neutral-800 bg-neutral-950 text-neutral-50 shadow-sm hover:border-neutral-700 hover:bg-neutral-900 dark:border-neutral-700/80 dark:bg-neutral-900 dark:hover:bg-neutral-800",
    },
    size: {
      sm: "h-8 px-3.5 text-xs",
      md: "h-10 px-5 text-sm",
      lg: "h-11 px-6 text-[15px]",
    },
    radius: {
      pill: "rounded-full",
      default: "rounded-lg",
    },
  },
  compoundVariants: [{ size: "lg", radius: "default", class: "rounded-xl" }],
  defaultVariants: {
    variant: "outline",
    size: "md",
    radius: "pill",
  },
});

/** 不同变体下的前缀提示符颜色，浅深主题均保证高对比度 */
export const PREFIX_TONE_CLASSES = {
  outline: "text-muted-foreground",
  primary: "text-primary-foreground",
  signal: "text-signal-foreground",
  terminal: "text-emerald-400",
} as const;

/** 光标形态 */
export const CARET_STYLE_CLASSES = {
  line: "ml-px h-[1.1em] w-[1.5px] rounded-full bg-current",
  block: "ml-0.5 h-[1.05em] w-[0.55em] rounded-[2px] bg-current",
} as const;
type TypewriterVariantProps = VariantProps<typeof typewriterButtonVariants>;

/** 视觉变体 */
export type TypewriterButtonVariant = NonNullable<TypewriterVariantProps["variant"]>;

/** 尺寸 */
export type TypewriterButtonSize = NonNullable<TypewriterVariantProps["size"]>;

/** 圆角风格 */
export type TypewriterButtonRadius = NonNullable<TypewriterVariantProps["radius"]>;

/** 光标形态：竖线或终端方块 */
export type TypewriterCursorStyle = "line" | "block";

/** TypewriterButton 内部生成的文案 */
export interface TypewriterButtonLabels {
  /** 加载态的读屏提示文案 */
  loading: string;
}

export interface TypewriterButtonProps extends Omit<ComponentProps<"button">, "children"> {
  /** 按钮上的文字，逐字显示的就是它 */
  label: string;
  /** 视觉变体，默认 outline */
  variant?: TypewriterButtonVariant;
  /** 按钮尺寸，默认 md */
  size?: TypewriterButtonSize;
  /** 圆角风格，默认 pill */
  radius?: TypewriterButtonRadius;
  /** 可选命令提示符前缀（如 "$" 或 ">"），纯视觉装饰 */
  prefix?: string;
  /** 打字光标样式，默认 line */
  cursorStyle?: TypewriterCursorStyle;
  /** 每个字符之间的间隔，单位毫秒，默认 75 */
  charDuration?: number;
  /** 挂载后是否立即开始打字，默认否 */
  autoStart?: boolean;
  /** 逐字显示时是否播放机械按键音效，默认是 */
  sound?: boolean;
  /** 是否处于加载态；为真时展示旋转指示器并阻止重复触发，默认 false */
  loading?: boolean;
  /** 覆盖组件内部文案 */
  labels?: Partial<TypewriterButtonLabels>;
  /** 全部字符显示完后调用 */
  onComplete?: () => void;
}
interface KeySoundPlayer {
  /** 在用户手势回调中预热并恢复音频上下文，满足浏览器自动播放策略 */
  unlock: () => void;
  /** 触发一次按键音 */
  play: () => void;
  /** 释放音频上下文 */
  close: () => void;
}

const getAudioContextConstructor = (): typeof AudioContext | undefined => {
  if (typeof globalThis === "undefined") return undefined;
  const host = globalThis as typeof globalThis & {
    webkitAudioContext?: typeof AudioContext;
  };
  return host.AudioContext ?? host.webkitAudioContext;
};

/** 合成一次清脆的指数衰减滤波噪声脉冲 */
const playClick = (ctx: AudioContext) => {
  if (ctx.state === "suspended") void ctx.resume().catch(() => {});
  const duration = 0.016;
  const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < sampleCount; i += 1) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sampleCount * 0.28));
  }

  const source = ctx.createBufferSource();
  source.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  // 轻微频偏让连续打字更自然，避免听感僵硬
  filter.frequency.value = 1900 + Math.random() * 650;
  filter.Q.value = 1.6;

  const gain = ctx.createGain();
  const now = ctx.currentTime;
  gain.gain.setValueAtTime(0.06, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  source.start(now);
  source.stop(now + duration);
};

const createKeySound = (): KeySoundPlayer => {
  let context: AudioContext | null = null;

  const ensureContext = (): AudioContext | null => {
    if (context) return context;
    const AudioCtx = getAudioContextConstructor();
    if (!AudioCtx) return null;
    try {
      context = new AudioCtx();
    } catch {
      return null;
    }
    return context;
  };

  return {
    unlock: () => {
      const ctx = ensureContext();
      if (ctx && ctx.state === "suspended") void ctx.resume().catch(() => {});
    },
    play: () => {
      const ctx = ensureContext();
      if (!ctx) return;
      try {
        playClick(ctx);
      } catch {
        // 忽略自动播放限制或已关闭的音频上下文
      }
    },
    close: () => {
      if (!context) return;
      const target = context;
      context = null;
      try {
        void target.close().catch(() => {});
      } catch {
        // 忽略关闭异常
      }
    },
  };
};
const prefersReducedMotion = () =>
  typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

interface TypewriterOptions {
  label: string;
  charDuration: number;
  autoStart: boolean;
  sound: boolean;
  onComplete?: (() => void) | undefined;
}

/** 管理按键音效播放器的生命周期，卸载或关闭音效时释放音频上下文 */
const useKeySoundPlayer = (enabled: boolean) => {
  const enabledRef = useRef(enabled);
  const playerRef = useRef<ReturnType<typeof createKeySound> | null>(null);

  useEffect(() => {
    enabledRef.current = enabled;
    if (!enabled && playerRef.current) {
      playerRef.current.close();
      playerRef.current = null;
    }
  });

  useEffect(
    () => () => {
      playerRef.current?.close();
      playerRef.current = null;
    },
    [],
  );

  const unlock = () => {
    if (!enabledRef.current) return;
    playerRef.current ??= createKeySound();
    playerRef.current.unlock();
  };

  const playIfVisible = (char: string | undefined) => {
    if (!enabledRef.current || !char || /\s/.test(char)) return;
    playerRef.current ??= createKeySound();
    playerRef.current.play();
  };

  return { unlock, playIfVisible };
};

const startTypingTimer = (
  chars: string[],
  charDuration: number,
  playChar: (ch: string | undefined) => void,
  onStep: (count: number) => void,
  onDone: () => void,
) => {
  if (prefersReducedMotion() || chars.length === 0) {
    const t = setTimeout(() => {
      onStep(chars.length);
      onDone();
    }, 0);
    return () => clearTimeout(t);
  }
  let count = 0;
  const timer = setInterval(() => {
    count += 1;
    playChar(chars[count - 1]);
    onStep(count);
    if (count >= chars.length) {
      clearInterval(timer);
      onDone();
    }
  }, charDuration);
  return () => clearInterval(timer);
};

const useTypewriter = ({
  label,
  charDuration,
  autoStart,
  sound,
  onComplete,
}: TypewriterOptions) => {
  const chars = useMemo(() => Array.from(label), [label]);
  const [visible, setVisible] = useState(autoStart ? 0 : chars.length);
  const [run, setRun] = useState(autoStart ? 1 : 0);
  const [typing, setTyping] = useState(autoStart);
  const onCompleteRef = useRef(onComplete);
  const soundPlayer = useKeySoundPlayer(sound);
  const playCharRef = useRef(soundPlayer.playIfVisible);

  useEffect(() => {
    onCompleteRef.current = onComplete;
    playCharRef.current = soundPlayer.playIfVisible;
  });

  useEffect(() => {
    if (run === 0) return undefined;
    return startTypingTimer(
      chars,
      charDuration,
      (ch) => playCharRef.current(ch),
      setVisible,
      () => {
        setTyping(false);
        onCompleteRef.current?.();
      },
    );
  }, [run, chars, charDuration]);

  const start = () => {
    if (prefersReducedMotion()) {
      setVisible(chars.length);
      setTyping(false);
      onCompleteRef.current?.();
      return;
    }
    soundPlayer.unlock();
    setVisible(0);
    setTyping(true);
    setRun((current) => current + 1);
  };

  return { text: run === 0 ? label : chars.slice(0, visible).join(""), typing, start };
};
interface TypewriterContentProps {
  label: string;
  text: string;
  prefix?: string | undefined;
  variant: TypewriterButtonVariant;
  cursorStyle: TypewriterCursorStyle;
  loading: boolean;
}

const TypewriterContent = ({
  label,
  text,
  prefix,
  variant,
  cursorStyle,
  loading,
}: TypewriterContentProps) => (
  <>
    {loading && (
      <LoaderCircle
        aria-hidden="true"
        data-slot="typewriter-spinner"
        className="size-3.5 shrink-0 animate-spin motion-reduce:animate-none"
      />
    )}
    {prefix && (
      <span
        aria-hidden="true"
        data-slot="typewriter-prefix"
        className={PREFIX_TONE_CLASSES[variant]}
      >
        {prefix}
      </span>
    )}
    <span
      aria-hidden="true"
      data-slot="typewriter-content"
      className="relative inline-flex items-center"
    >
      {/* 不可见的完整文字，只用来占住宽度 */}
      <span className="invisible">{label}</span>
      <span className="absolute inset-0 flex items-center">
        <span data-slot="typewriter-text" data-testid="typewriter-text">
          {text}
        </span>
        <span
          data-slot="typewriter-caret"
          className={cn(
            "opacity-0 in-data-typing:animate-pulse in-data-typing:opacity-100 motion-reduce:animate-none",
            CARET_STYLE_CLASSES[cursorStyle],
          )}
        />
      </span>
    </span>
  </>
);

const resolveAriaLabel = (props: TypewriterButtonProps, loading: boolean): string => {
  if (props["aria-label"]) return props["aria-label"];
  if (!loading) return props.label;
  return `${props.label} (${props.labels?.loading ?? DEFAULT_TYPEWRITER_BUTTON_LABELS.loading})`;
};

const extractButtonProps = (props: TypewriterButtonProps) => {
  const {
    label: _label,
    variant: _variant,
    size: _size,
    radius: _radius,
    prefix: _prefix,
    cursorStyle: _cursorStyle,
    charDuration: _charDuration,
    autoStart: _autoStart,
    sound: _sound,
    loading: _loading,
    labels: _labels,
    onComplete: _onComplete,
    className: _className,
    type: _type,
    onClick: _onClick,
    "aria-label": _ariaLabel,
    ...rest
  } = props;
  return rest;
};

const resolveConfig = (props: TypewriterButtonProps) => ({
  variant: props.variant ?? "outline",
  size: props.size ?? "md",
  radius: props.radius ?? "pill",
  cursorStyle: props.cursorStyle ?? "line",
  charDuration: props.charDuration ?? 75,
  autoStart: Boolean(props.autoStart),
  sound: props.sound ?? true,
  loading: Boolean(props.loading),
  type: props.type ?? "button",
});

export const TypewriterButton = (props: TypewriterButtonProps) => {
  const cfg = resolveConfig(props);
  const { text, typing, start } = useTypewriter({
    label: props.label,
    charDuration: cfg.charDuration,
    autoStart: cfg.autoStart,
    sound: cfg.sound,
    onComplete: props.onComplete,
  });

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (cfg.loading) {
      event.preventDefault();
      return;
    }
    start();
    props.onClick?.(event);
  };

  return (
    <button
      type={cfg.type}
      aria-label={resolveAriaLabel(props, cfg.loading)}
      aria-busy={cfg.loading || undefined}
      aria-disabled={cfg.loading || undefined}
      data-slot="typewriter-button"
      data-variant={cfg.variant}
      data-size={cfg.size}
      data-radius={cfg.radius}
      data-typing={typing ? "" : undefined}
      data-loading={cfg.loading ? "" : undefined}
      className={cn(
        typewriterButtonVariants({ variant: cfg.variant, size: cfg.size, radius: cfg.radius }),
        props.className,
      )}
      onClick={handleClick}
      {...extractButtonProps(props)}
    >
      <TypewriterContent
        label={props.label}
        text={text}
        prefix={props.prefix}
        variant={cfg.variant}
        cursorStyle={cfg.cursorStyle}
        loading={cfg.loading}
      />
    </button>
  );
};

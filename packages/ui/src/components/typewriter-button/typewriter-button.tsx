"use client";

/**
 * TypewriterButton：点击后把文字逐字重新打出来的按钮。
 *
 * 可访问名称始终是完整的 label，逐字变化的部分对辅助技术隐藏，
 * 屏幕阅读器不会把打字过程读成一串零碎的字符。
 * 按钮的宽度由一份不可见的完整文字撑住，打字过程中不会跳动。
 * 用户要求减少动态效果时光标不闪烁。
 */
import { cn } from "@matt-ui/utils";
import { LoaderCircle } from "lucide-react";
import type { MouseEvent } from "react";
import type {
  TypewriterButtonProps,
  TypewriterButtonVariant,
  TypewriterCursorStyle,
} from "./typewriter-button.types.js";
import {
  CARET_STYLE_CLASSES,
  DEFAULT_TYPEWRITER_BUTTON_LABELS,
  PREFIX_TONE_CLASSES,
  typewriterButtonVariants,
} from "./typewriter-button.variants.js";
import { useTypewriter } from "./use-typewriter.js";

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

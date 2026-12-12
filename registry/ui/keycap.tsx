// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
/**
 * Keycap：3D 凸起的实体键帽，把快捷键画成「你要按的那颗键」。
 *
 * 灵感来源：synara 的 Keycap（MIT 授权，apps/web/src/components/ui/keycap.tsx），
 * 按 matt-ui 约定重新实现：配色只消费 --ui-* 语义 Token、动效时长走 Token 阶梯、
 * 并补齐交互模式（语义 button）与键盘焦点环。
 *
 * 与 Kbd 的关系：Kbd 是静态的键帽样式标签（语义 <kbd>、紧贴行内文本）；
 * Keycap 是带按压行程的实体键帽，用于快捷键教学、演示与可点击的按键操作。
 *
 * 零交互底座：interactive 模式由原生 <button> 承载语义与键盘操作。
 *
 * 结构拆分：判别联合的两个分支各自落在独立组件上，
 * 分支组件的入参直接收窄到对应分支类型，rest 属性天然匹配渲染目标。
 */

import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { type ComponentProps } from "react";

/** 裙边高度即按压行程：3px */
export const KEYCAP_TRAVEL_PX = 3;

/** 根元素：inline-flex 容器，底部预留裙边空间 */
export const keycapRootVariants = cva(
  "group/keycap relative inline-flex shrink-0 select-none pb-[3px] align-middle",
  {
    variants: {
      pending: {
        true: "opacity-45",
        false: "",
      },
    },
    defaultVariants: { pending: false },
  },
);

/**
 * 裙边：铺满根元素底部 3px 行程区的深色层，顶边内缩给帽面让位。
 * 不透明度对齐 synara 的键帽厚度（前景色 24%）：12% 在浅色主题下
 * 几乎与帽面阴影融为一体，看不出按键的实体厚度。
 */
export const KEYCAP_SKIRT_CLASS =
  "absolute inset-x-0 top-[3px] bottom-0 rounded-[9px] bg-foreground/22 dark:bg-black/60";

/** 帽面尺寸阶梯 */
export const keycapFaceVariants = cva(
  [
    // 布局：方形键帽、内容居中
    "relative inline-flex items-center justify-center font-sans font-medium text-foreground leading-none",
    // 顶面：浅色渐变 + 发丝边线 + 顶边高光与底边微光（消费 --ui-* 阴影基色 Token）
    "border border-solid border-border bg-linear-to-b from-card to-muted",
    "shadow-[inset_0_1px_0_var(--ui-specular),inset_0_-1px_0_var(--ui-bevel),0_1px_2px_color-mix(in_oklab,var(--ui-shadow-color)_12%,transparent)]",
    // 动效：时长与缓动走 CSS 变量切换而非类名覆盖——压下时变量换成瞬时/加速、
    // 松开回到慢速过冲，单一 transition 声明不存在同优先级后来者覆盖的失效风险
    "[--keycap-press-duration:var(--ui-duration-slow)] [--keycap-press-ease:cubic-bezier(0.34,1.56,0.64,1)]",
    "transition-transform duration-(--keycap-press-duration) ease-(--keycap-press-ease)",
    "motion-reduce:transition-none motion-reduce:duration-0",
  ],
  {
    variants: {
      size: {
        sm: "h-8 min-w-8 rounded-md px-2 text-sm",
        md: "h-12 min-w-12 rounded-[9px] px-3.5 text-lg",
        lg: "h-16 min-w-16 rounded-xl px-4 text-2xl",
      },
    },
    defaultVariants: { size: "md" },
  },
);

/**
 * 按压位移类：快进（瞬时）压下 3px，完整露出裙边。
 * 快进通过覆写 --keycap-press-* 变量生效：帽面的 duration/ease 单一声明
 * 引用这两个变量，按压时变量换值即换节奏，不存在类名优先级竞争。
 */
export const KEYCAP_PRESSED_CLASS =
  "translate-y-[3px] [--keycap-press-duration:var(--ui-duration-instant)] [--keycap-press-ease:ease-in]";

/** 交互态 active 按压：跟随 button 的 active 伪类自动触发（快进同样靠变量覆写） */
export const KEYCAP_ACTIVE_CLASS =
  "group-active/keycap:translate-y-[3px] group-active/keycap:[--keycap-press-duration:var(--ui-duration-instant)] group-active/keycap:[--keycap-press-ease:ease-in]";

/** 交互根元素的焦点环与光标 */
export const KEYCAP_INTERACTIVE_CLASS =
  "cursor-pointer outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid rounded-[9px]";
export type KeycapSize = "sm" | "md" | "lg";

interface KeycapBaseProps {
  /** 受控按压态：帽面压下 3px，松开后以过冲缓动回弹 */
  pressed?: boolean;
  /** 半透明待激活态：用于教学序列中尚未按下的键位槽 */
  pending?: boolean;
  /** 尺寸阶梯：sm 8×8 / md 12×12（默认，教学展示）/ lg 16×16 */
  size?: KeycapSize;
}

/**
 * 展示分支：渲染为纯展示的 <span>。
 * 按钮专属属性（type、disabled、表单属性）与鼠标/键盘事件属性一并剔除，
 * 展示键帽本来就不该接收点击语义。
 */
export interface KeycapDisplayProps
  extends
    KeycapBaseProps,
    Omit<
      ComponentProps<"span">,
      | "onClick"
      | "onDoubleClick"
      | "onMouseDown"
      | "onMouseUp"
      | "onKeyDown"
      | "onKeyUp"
      | "onKeyPress"
    > {
  interactive?: false;
}

/** 交互分支：渲染为 <button type="button">，按压反馈跟随 active 伪类自动触发 */
export interface KeycapInteractiveProps
  extends KeycapBaseProps, Omit<ComponentProps<"button">, "type"> {
  interactive: true;
}

/** 键帽 Props：按 interactive 分支判别 */
export type KeycapProps = KeycapDisplayProps | KeycapInteractiveProps;
/** 裙边 + 帽面的共享零件：交互/展示两个分支渲染同一副 3D 结构 */
const KeycapBody = ({
  pressed,
  size,
  active,
  children,
}: {
  pressed: boolean;
  size: KeycapSize;
  active: boolean;
  children: KeycapProps["children"];
}) => (
  <>
    <span aria-hidden="true" data-slot="keycap-skirt" className={KEYCAP_SKIRT_CLASS} />
    <span
      data-slot="keycap-face"
      className={cn(
        keycapFaceVariants({ size }),
        pressed && KEYCAP_PRESSED_CLASS,
        active && KEYCAP_ACTIVE_CLASS,
      )}
    >
      {children}
    </span>
  </>
);

/** 交互分支：原生 button 承载点击与键盘语义，按压反馈跟随 active 伪类自动触发 */
const InteractiveKeycap = (input: KeycapInteractiveProps) => {
  const {
    pressed = false,
    pending = false,
    size = "md",
    interactive: _i,
    className,
    children,
    ...props
  } = input;
  return (
    <button
      type="button"
      data-slot="keycap"
      className={cn(keycapRootVariants({ pending }), KEYCAP_INTERACTIVE_CLASS, className)}
      {...props}
    >
      <KeycapBody pressed={pressed} size={size} active>
        {children}
      </KeycapBody>
    </button>
  );
};

/** 展示分支：纯展示的 span，不接收任何点击语义 */
const DisplayKeycap = (input: KeycapDisplayProps) => {
  const {
    pressed = false,
    pending = false,
    size = "md",
    interactive: _i,
    className,
    children,
    ...props
  } = input;
  return (
    <span data-slot="keycap" className={cn(keycapRootVariants({ pending }), className)} {...props}>
      <KeycapBody pressed={pressed} size={size} active={false}>
        {children}
      </KeycapBody>
    </span>
  );
};

export const Keycap = (input: KeycapProps) =>
  input.interactive ? <InteractiveKeycap {...input} /> : <DisplayKeycap {...input} />;

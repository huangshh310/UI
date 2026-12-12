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
import { cn } from "@matt-ui/utils";
import type {
  KeycapDisplayProps,
  KeycapInteractiveProps,
  KeycapProps,
  KeycapSize,
} from "./keycap.types.js";
import {
  KEYCAP_ACTIVE_CLASS,
  KEYCAP_INTERACTIVE_CLASS,
  KEYCAP_PRESSED_CLASS,
  KEYCAP_SKIRT_CLASS,
  keycapFaceVariants,
  keycapRootVariants,
} from "./keycap.variants.js";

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

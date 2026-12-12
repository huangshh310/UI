/**
 * Keycap 的样式定义。
 *
 * 3D 键帽的立体感由三层叠加出来：
 * 1. 裙边层（skirt）：根元素底部 3px 区域内嵌一层更深的色块，即键帽厚度；
 * 2. 帽面层（face）：浅色渐变顶面 + 顶边高光/底边微光发丝描边，浮在裙边之上；
 * 3. 按压态（pressed / active）：帽面 translate-y 压下 3px，露出完整裙边。
 *
 * 动效节奏：压下用瞬时短时长（快进）、回弹用慢速过冲缓动 cubic-bezier(0.34,1.56,0.64,1)。
 * reduced-motion 下时长 Token 本身已降级为 0.01ms（由 tokens 包全局处理），
 * 这里再叠加 motion-reduce:transition-none 直接切换，双保险。
 */
import { cva } from "class-variance-authority";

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

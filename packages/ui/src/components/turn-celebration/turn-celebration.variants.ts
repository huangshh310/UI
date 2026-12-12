/**
 * TurnCelebration 的样式定义：时序常量、Tailwind 类名与注入的关键帧样式表。
 *
 * 两种变体共享同一套「错峰点亮」的编排哲学：
 * 全部动画为纯 CSS 关键帧驱动（零 rAF），时序参数以毫秒常量的形式
 * 同时服务 JS 内联编排与播放窗口推导（推导过程见 turn-celebration-choreography），
 * 两处永不失配。
 *
 * 时序常量被 choreography 与视图模块在顶层求值引用：Registry 扁平化
 * 把样式模块拼在最前，常量必须留在本文件而不能下沉到部件模块。
 */
import { cva } from "class-variance-authority";

/* ---------- steps 变体：徽章与余烬的时序 ---------- */

/** 第一个徽章开始播放的延迟（毫秒）：让庆祝先深呼吸半拍 */
export const TC_STEP_FIRST_MS = 240;
/** 相邻步骤徽章的错峰间隔（毫秒） */
export const TC_STEP_STAGGER_MS = 150;
/** 单个徽章「数字 → 勾选」翻转的动画时长（毫秒） */
export const TC_STEP_FLIP_MS = 1500;
/** 余烬粒子漂浮时长基准（毫秒） */
export const TC_EMBER_MS = 1100;
/** 余烬粒子总数下限（即使只有两步也保有一丝庆祝感） */
export const TC_EMBER_MIN = 6;
/** 余烬粒子总数上限：克制是庆祝动画的第一美德 */
export const TC_EMBER_MAX = 10;

/* ---------- constellation 变体：星座网络的时序 ---------- */

/** 中枢亮起的延迟（毫秒） */
export const TC_HUB_MS = 120;
/** 第一段连线开始描画的延迟（毫秒） */
export const TC_EDGE_FIRST_MS = 300;
/** 相邻连线段的错峰间隔（毫秒） */
export const TC_EDGE_STAGGER_MS = 110;
/** 单段连线的描画时长（毫秒） */
export const TC_EDGE_DRAW_MS = 330;
/** 节点点亮的动画时长（毫秒） */
export const TC_NODE_POP_MS = 520;
/** 星光粒子数量：克制散布 */
export const TC_SPARKLE_COUNT = 7;

/* ---------- Tailwind 类名 ---------- */

/** 根容器：steps 变体 inline-flex 横排，constellation 变体相对定位块 */
export const turnCelebrationRootVariants = cva("font-sans", {
  variants: {
    variant: {
      steps: "inline-flex max-w-full items-center",
      constellation: "relative block h-24 w-full overflow-hidden",
    },
  },
  defaultVariants: { variant: "steps" },
});

/** steps 变体的步骤列表：横向流式排布 */
export const turnCelebrationListVariants = cva(
  "flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1.5",
  {
    variants: {
      variant: {
        steps: "",
        constellation: "absolute inset-0 block",
      },
    },
    defaultVariants: { variant: "steps" },
  },
);

/** 单个步骤的行内容器 */
export const turnCelebrationStepVariants = cva(
  "flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground",
  {
    variants: {
      variant: {
        steps: "",
        constellation: "absolute text-center text-xs",
      },
    },
    defaultVariants: { variant: "steps" },
  },
);

/** 编号徽章外壳：完成态为 success 实心，描边环常存（填充后与底色同色不可见），播放态由关键帧接管填充过程 */
export const turnCelebrationBadgeVariants = cva(
  "relative inline-flex size-4.5 shrink-0 items-center justify-center rounded-full bg-success text-success-foreground shadow-[inset_0_0_0_1.5px_var(--ui-success)]",
);

/** 徽章内的序号数字：完成态透明（已被勾选取代），播放态由关键帧驱动 */
export const turnCelebrationNumberVariants = cva(
  "font-mono text-[9px] leading-none font-bold tabular-nums opacity-0",
);

/** 勾选描边：完成态静态呈现，播放态由关键帧描画 */
export const turnCelebrationCheckVariants = cva("absolute inset-0 m-auto size-3");

/** 步骤文案 */
export const turnCelebrationLabelVariants = cva("truncate");

/* ---------- 注入的关键帧样式表（React 按 precedence 去重，多实例只保留一份） ---------- */

/**
 * steps 变体关键帧：
 * - 徽章：弹出 → 数字退场同时填充 success → 勾选描画，收尾与静态完成态无缝衔接
 * - 勾选/数字：在同一枚徽章的网格里叠放，各占一半时间轴
 * - 余烬：自徽章升起、侧向漂移、渐隐，参数由内联 CSS 变量逐粒子求值
 */
const STEPS_KEYFRAMES = `
@keyframes mtc-badge{
  0%{opacity:0;transform:translateY(7px) scale(0.3);background-color:transparent;color:var(--ui-success)}
  12%{opacity:1;transform:translateY(0) scale(1.18)}
  22%{transform:translateY(0) scale(1)}
  44%{background-color:transparent;color:var(--ui-success)}
  52%{transform:scale(1.12)}
  54%,100%{opacity:1;transform:translateY(0) scale(1);background-color:var(--ui-success);color:var(--ui-success-foreground)}
}
@keyframes mtc-number{
  0%{opacity:0}
  10%,38%{opacity:1;transform:scale(1)}
  48%,100%{opacity:0;transform:scale(0.45)}
}
@keyframes mtc-check{
  0%,46%{opacity:0;stroke-dashoffset:12}
  62%,100%{opacity:1;stroke-dashoffset:0}
}
@keyframes mtc-ember{
  0%{opacity:0;transform:translate(0,0) scale(0.4)}
  14%{opacity:1}
  100%{opacity:0;transform:translate(var(--mtc-drift-x,0px),-30px) scale(0.15)}
}
`;

/**
 * constellation 变体关键帧：
 * - 连线以 stroke-dashoffset 描画，亮头沿连线行驶（两段描边共用同一几何）
 * - 节点点亮时外环扩散一圈；星光缩放 + 旋转闪烁
 * - 动画参数（长度、相位、漂移）由内联 CSS 变量逐元素求值
 */
const CONSTELLATION_KEYFRAMES = `
@keyframes mtc-edge-draw{
  from{stroke-dashoffset:var(--mtc-len,20)}
  to{stroke-dashoffset:0}
}
@keyframes mtc-edge-pulse{
  0%{opacity:1;stroke-dashoffset:5}
  80%{opacity:1}
  100%{opacity:0;stroke-dashoffset:calc(var(--mtc-len,20) * -1)}
}
@keyframes mtc-node{
  0%{opacity:0;transform:scale(0.2)}
  35%{opacity:1;transform:scale(1.45)}
  78%,100%{opacity:1;transform:scale(1)}
}
@keyframes mtc-node-ring{
  0%{opacity:0.75;transform:scale(1)}
  100%{opacity:0;transform:scale(3.2)}
}
@keyframes mtc-sparkle{
  0%{opacity:0;transform:scale(0.2) rotate(0deg)}
  22%{opacity:1;transform:scale(1) rotate(28deg)}
  60%{opacity:0.85;transform:scale(0.8) rotate(52deg)}
  100%{opacity:0;transform:scale(0.25) rotate(80deg)}
}
`;

/**
 * 节点点亮的扩散环：innerHTML 无法生成的伪元素效果，
 * 以一层描边元素 + 关键帧扩散实现，仅播放态挂载。
 */
const RING_RULES = `
.mtc-ring{
  position:absolute;inset:0;border-radius:9999px;
  border:1.5px solid var(--ui-signal);opacity:0;pointer-events:none;
  animation:mtc-node-ring 560ms var(--mtc-delay,0ms) ease-out both;
}
`;

/**
 * 组件注入的内联样式表。
 * reduced-motion 双保险：JS 侧已跳过播放态渲染，此处的媒体查询
 * 保证即便消费者自行拼接近似结构也不会出现动画残留。
 */
export const TURN_CELEBRATION_STYLE_TEXT = (
  STEPS_KEYFRAMES +
  CONSTELLATION_KEYFRAMES +
  RING_RULES +
  `
@media (prefers-reduced-motion: reduce){
  [data-slot^="turn-celebration"] *{animation:none !important}
}
`
).trim();

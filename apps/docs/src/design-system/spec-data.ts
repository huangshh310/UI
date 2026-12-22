import {
  ICON_SIZE_ROWS,
  PRIMITIVE_LINKS,
  STATUS_AND_PALETTE_GROUPS,
  type PrimitiveLinkSpec,
} from "./spec-colors-extra";
export { ICON_SIZE_ROWS, PRIMITIVE_LINKS, type PrimitiveLinkSpec };
export {
  CONTROL_HEIGHT_ROWS,
  LAYER_ROWS,
  MOTION_ROWS,
  RADIUS_ROWS,
  SHADOW_ROWS,
  SPACING_ROWS,
} from "./spec-scales";

export interface TokenRowSpec {
  id: string;
  name: string;
  cssVar: string;
  lightValue: string;
  darkValue?: string;
  note: string;
  kind:
    | "text"
    | "on-primary"
    | "surface"
    | "border"
    | "action"
    | "status-text"
    | "status-soft"
    | "palette"
    | "radius"
    | "shadow"
    | "space"
    | "height"
    | "motion"
    | "z";
}

export interface TokenGroupSpec {
  id: string;
  title: string;
  description: string;
  rows: readonly TokenRowSpec[];
}

export interface DesignModuleCard {
  id: string;
  title: string;
  count: number;
  summary: string;
}

export const DESIGN_MODULES: readonly DesignModuleCard[] = [
  {
    id: "colors",
    title: "色彩",
    count: 32,
    summary: "三层色彩：中性表面、状态文字/柔和底色与 9 色调色板",
  },
  {
    id: "typography",
    title: "排印",
    count: 2,
    summary: "无衬线与等宽双栈、tabular-nums 与紧凑标题字距",
  },
  { id: "radius", title: "圆角", count: 6, summary: "从 4.8px 到全胶囊的同心嵌套圆角规则" },
  { id: "shadows", title: "阴影", count: 5, summary: "0.5px 极细外环搭配轻盈漫射微影" },
  {
    id: "spacing",
    title: "间距",
    count: 7,
    summary: "2px/4px 步进网格与三档对齐控件高度（28 / 32 / 36px）",
  },
  {
    id: "motion",
    title: "动效",
    count: 5,
    summary: "统一 ease-out 缓动曲线与 prefers-reduced-motion 降级",
  },
  {
    id: "iconography",
    title: "图标",
    count: 4,
    summary: "12 / 14 / 16 / 20px 刻度与静默单色克制原则",
  },
  {
    id: "focus",
    title: "焦点",
    count: 3,
    summary: "仅在 :focus-visible 出现的 2px 蔚蓝焦点环与输入框边线强化",
  },
  {
    id: "layers",
    title: "层级",
    count: 5,
    summary: "从页面基座到浮层与 Top Layer 的严格 z-index 刻度",
  },
];

export const COLOR_GROUPS: readonly TokenGroupSpec[] = [
  {
    id: "color-text",
    title: "文字与墨色（Text）",
    description: "浅色与深色下全部正文与辅助文字对比度均不低于 5.3:1。",
    rows: [
      {
        id: "fg",
        name: "主正文（Ink / Foreground）",
        cssVar: "--ui-foreground",
        lightValue: "#171717",
        darkValue: "#ededed",
        note: "标题、正文与激活态图标",
        kind: "text",
      },
      {
        id: "muted-fg",
        name: "辅助文字（Muted）",
        cssVar: "--ui-muted-foreground",
        lightValue: "#5c5c60",
        darkValue: "#9b9ba1",
        note: "说明文案、时间戳与静默图标",
        kind: "text",
      },
    ],
  },
  {
    id: "color-surfaces",
    title: "表面阶梯（Surfaces）",
    description: "以克制的灰白明度差建立层级，优先留白与表面阶梯。",
    rows: [
      {
        id: "bg",
        name: "页面画布（Background）",
        cssVar: "--ui-background",
        lightValue: "#f8f8f8",
        darkValue: "#0e0e10",
        note: "应用外壳底布与页面画布",
        kind: "surface",
      },
      {
        id: "sidebar",
        name: "侧栏表面（Sidebar）",
        cssVar: "--ui-sidebar",
        lightValue: "#f5f5f5",
        darkValue: "#121213",
        note: "固定侧栏与导航基座",
        kind: "surface",
      },
      {
        id: "card",
        name: "抬升卡片（Card / Surface）",
        cssVar: "--ui-card",
        lightValue: "#ffffff",
        darkValue: "#171719",
        note: "内嵌工作区、浮卡与激活页签",
        kind: "surface",
      },
      {
        id: "popover",
        name: "弹出浮层（Overlay / Popover）",
        cssVar: "--ui-popover",
        lightValue: "#ffffff",
        darkValue: "#1c1c1f",
        note: "下拉菜单、命令面板与气泡浮层",
        kind: "surface",
      },
      {
        id: "secondary",
        name: "次级托盘（Subtle / Secondary）",
        cssVar: "--ui-secondary",
        lightValue: "#f2f2f3",
        darkValue: "#1f1f22",
        note: "分段滑轨、表格斑马行与芯片底色",
        kind: "surface",
      },
      {
        id: "accent",
        name: "交互悬停（Accent）",
        cssVar: "--ui-accent",
        lightValue: "#eaeaea",
        darkValue: "#28282c",
        note: "列表行、菜单项与幽灵按钮悬停底色",
        kind: "surface",
      },
    ],
  },
  {
    id: "color-borders",
    title: "描边与边线（Borders）",
    description: "常规容器使用 8%/10% 极细发丝线；聚焦或强调控件切换为 13%/20% 强化边线。",
    rows: [
      {
        id: "border",
        name: "发丝边线（Border）",
        cssVar: "--ui-border",
        lightValue: "rgba(0, 0, 0, 0.08)",
        darkValue: "rgba(255, 255, 255, 0.10)",
        note: "面板分割线与静默边框",
        kind: "border",
      },
      {
        id: "border-strong",
        name: "强化边线（Border Strong）",
        cssVar: "--ui-border-strong",
        lightValue: "rgba(0, 0, 0, 0.13)",
        darkValue: "rgba(255, 255, 255, 0.20)",
        note: "输入框聚焦与控件悬停强化边线",
        kind: "border",
      },
      {
        id: "input",
        name: "高对比控件描边（Input）",
        cssVar: "--ui-input",
        lightValue: "rgba(0, 0, 0, 0.44)",
        darkValue: "rgba(255, 255, 255, 0.36)",
        note: "复选框、单选框、开关等独立选框（>= 3:1）",
        kind: "border",
      },
    ],
  },
  {
    id: "color-actions",
    title: "主操作与焦点（Actions）",
    description:
      "主操作与全部控件选中态统一收敛至中性深墨/柔白，蔚蓝仅保留给键盘焦点环与显式信号变体。",
    rows: [
      {
        id: "primary",
        name: "主操作（Primary）",
        cssVar: "--ui-primary",
        lightValue: "#1c1c1e",
        darkValue: "#f4f4f5",
        note: "主 CTA、开关/选框/日历/步进器等全部默认选中态",
        kind: "action",
      },
      {
        id: "on-primary",
        name: "主操作前景（On Primary）",
        cssVar: "--ui-primary-foreground",
        lightValue: "#ffffff",
        darkValue: "#121213",
        note: "主操作按钮与选中态上的文字、图标与反差胶囊",
        kind: "on-primary",
      },
      {
        id: "ring",
        name: "焦点环（Focus Ring）",
        cssVar: "--ui-ring",
        lightValue: "#0060e2",
        darkValue: "#4d8dff",
        note: "仅在 :focus-visible 出现的 2px 键盘焦点外环",
        kind: "action",
      },
      {
        id: "signal",
        name: "信号色（Signal · 按需显式变体）",
        cssVar: "--ui-signal",
        lightValue: "#0070d6",
        darkValue: "#0070d6",
        note: '不作为默认主控件底色；仅在显式声明 variant="signal" 时启用（4.90:1）',
        kind: "action",
      },
    ],
  },
  ...STATUS_AND_PALETTE_GROUPS,
];

export { LAYER_ROWS, MOTION_ROWS, RADIUS_ROWS, SHADOW_ROWS, SPACING_ROWS } from "./spec-scales";

export interface TokenRowSpec {
  id: string;
  name: string;
  cssVar: string;
  lightValue: string;
  darkValue?: string;
  note: string;
  kind:
    | "text"
    | "surface"
    | "border"
    | "action"
    | "status"
    | "radius"
    | "shadow"
    | "space"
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
    count: 18,
    summary: "纯净中性灰白阶梯、深墨主按钮与系统蔚蓝焦点信号",
  },
  {
    id: "typography",
    title: "排印",
    count: 6,
    summary: "无衬线与等宽双栈、tabular-nums 与紧凑标题字距",
  },
  {
    id: "radius",
    title: "圆角",
    count: 6,
    summary: "从 4.8px 到全胶囊的同心嵌套圆角规则（内圆角 = 外圆角 - 内边距）",
  },
  {
    id: "shadows",
    title: "阴影",
    count: 5,
    summary: "0.5px 极细外环搭配克制漫射微影，替代厚重边框",
  },
  {
    id: "spacing",
    title: "间距",
    count: 6,
    summary: "4px 基础网格与紧凑桌面控件高度（24 / 28 / 32px）",
  },
  {
    id: "motion",
    title: "动效",
    count: 5,
    summary: "统一 ease-out 缓动曲线与 prefers-reduced-motion 降级",
  },
  { id: "focus", title: "焦点", count: 2, summary: "仅在 :focus-visible 出现的 2px 蔚蓝焦点环" },
  { id: "layers", title: "层级", count: 5, summary: "从页面基座到提示浮层的严格 z-index 刻度" },
];

export const COLOR_GROUPS: readonly TokenGroupSpec[] = [
  {
    id: "color-text",
    title: "文字与墨色",
    description: "浅色与深色下全部正文与辅助文字对比度均不低于 5.3:1。",
    rows: [
      {
        id: "fg",
        name: "主正文（Foreground）",
        cssVar: "--ui-foreground",
        lightValue: "#171717",
        darkValue: "#ededed",
        note: "标题、正文与高权重图标",
        kind: "text",
      },
      {
        id: "muted-fg",
        name: "辅助文字（Muted Foreground）",
        cssVar: "--ui-muted-foreground",
        lightValue: "#5c5c60",
        darkValue: "#9b9ba1",
        note: "说明文案、时间与次级标签",
        kind: "text",
      },
    ],
  },
  {
    id: "color-surfaces",
    title: "表面阶梯",
    description: "通过极克制的灰白明度差建立层级，优先留白与表面阶梯而非堆叠边框。",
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
        name: "抬升卡片（Card）",
        cssVar: "--ui-card",
        lightValue: "#ffffff",
        darkValue: "#171719",
        note: "内嵌工作区、浮卡与激活页签",
        kind: "surface",
      },
      {
        id: "popover",
        name: "弹出浮层（Popover）",
        cssVar: "--ui-popover",
        lightValue: "#ffffff",
        darkValue: "#1c1c1f",
        note: "下拉菜单、命令面板与气泡浮层",
        kind: "surface",
      },
      {
        id: "secondary",
        name: "次级托盘（Secondary / Muted）",
        cssVar: "--ui-secondary",
        lightValue: "#f2f2f3",
        darkValue: "#1f1f22",
        note: "分段滑轨、输入框外托盘与芯片底色",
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
    title: "描边与焦点",
    description: "常规容器使用 8%/10% 极细发丝线；表单显式轮廓与焦点环满足 >= 3:1 非文本对比度。",
    rows: [
      {
        id: "border",
        name: "发丝分割线（Border）",
        cssVar: "--ui-border",
        lightValue: "rgba(0, 0, 0, 0.08)",
        darkValue: "rgba(255, 255, 255, 0.10)",
        note: "面板分割线与卡片 0.5px 外环",
        kind: "border",
      },
      {
        id: "input",
        name: "控件描边（Input）",
        cssVar: "--ui-input",
        lightValue: "rgba(0, 0, 0, 0.44)",
        darkValue: "rgba(255, 255, 255, 0.36)",
        note: "需显式高对比描边的独立表单控件",
        kind: "border",
      },
      {
        id: "ring",
        name: "键盘焦点环（Ring）",
        cssVar: "--ui-ring",
        lightValue: "#0060e2",
        darkValue: "#4d8dff",
        note: "仅在 :focus-visible 出现的 2px 蔚蓝外环",
        kind: "border",
      },
    ],
  },
  {
    id: "color-actions",
    title: "主操作与语义状态",
    description: "主操作按钮保持中性深墨/柔白，语义色克制用于状态胶囊、进度指示与关键告警。",
    rows: [
      {
        id: "primary",
        name: "主操作（Primary）",
        cssVar: "--ui-primary",
        lightValue: "#1c1c1e",
        darkValue: "#f4f4f5",
        note: "每屏唯一主 CTA 与强选中态",
        kind: "action",
      },
      {
        id: "signal",
        name: "信号色（Signal）",
        cssVar: "--ui-signal",
        lightValue: "#0070d6",
        darkValue: "#0070d6",
        note: "浅深一致的全系统信号色（4.90:1）",
        kind: "action",
      },
      {
        id: "info",
        name: "信息色（Info）",
        cssVar: "--ui-info",
        lightValue: "#005db5",
        darkValue: "#4fb0fe",
        note: "链接、未读点与进行中语义徽章",
        kind: "status",
      },
      {
        id: "success",
        name: "成功色（Success）",
        cssVar: "--ui-success",
        lightValue: "#126d3b",
        darkValue: "#7dcf9f",
        note: "完成、在线与正向趋势指标",
        kind: "status",
      },
      {
        id: "warning",
        name: "警示色（Warning）",
        cssVar: "--ui-warning",
        lightValue: "#8f4a00",
        darkValue: "#ffb35c",
        note: "待签批、注意与阈值预警",
        kind: "status",
      },
      {
        id: "destructive",
        name: "危险色（Destructive）",
        cssVar: "--ui-destructive",
        lightValue: "#b32605",
        darkValue: "#ff8a7a",
        note: "删除、阻断与错误状态",
        kind: "status",
      },
    ],
  },
];

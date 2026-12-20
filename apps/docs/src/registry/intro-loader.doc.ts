import type { ComponentDoc } from "./registry.types";

export const INTRO_LOADER_DOC: ComponentDoc = {
  slug: "intro-loader",
  name: "Intro Loader",
  description:
    "编辑器启动序列式品牌首屏遮罩，支持左对齐 kinetic type、default / minimal / spotlight 三种幕布风格、分段进度与减弱动效立即跳过。",
  category: "motion",
  registryName: "intro-loader",
  usage: `import { IntroLoader } from "@/components/ui/intro-loader";

const GREETINGS = [
  { text: "你好", lang: "ZH" },
  { text: "Hello", lang: "EN" },
  { text: "Acme", lang: "AC" },
];

<IntroLoader
  active={loading}
  greetings={GREETINGS}
  variant="spotlight"
  tone="signal"
  labels={{ skip: "跳过动画" }}
  onComplete={() => setLoading(false)}
/>`,
  createdAt: "2026-11-22",
  specimens: [
    {
      slug: "basic",
      name: "内联首屏过渡预览",
      description: "支持随时点击跳过或按 Escape 退出，不阻塞首屏访问。",
      file: "intro-loader/basic.tsx",
    },
    {
      slug: "minimal",
      name: "可重播品牌标语过场",
      description: "以非全屏容器模式演示三段品牌文案编排与重播触发控制。",
      file: "intro-loader/minimal.tsx",
      directory: false,
    },
    {
      slug: "spotlight",
      name: "Spotlight 柔光品牌幕布",
      description: '结合 variant="spotlight"、tone="signal" 与 subtitle 副标题呈现品牌发布过场。',
      file: "intro-loader/spotlight.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "active",
      type: "boolean",
      defaultValue: "必填",
      description: "是否处于播放激活状态。",
    },
    {
      name: "greetings",
      type: "IntroGreeting[]",
      defaultValue: "必填",
      description: "轮播字标序列（可选 lang 元信息标号），由使用者提供；为空时不渲染遮罩。",
    },
    {
      name: "variant",
      type: '"default" | "minimal" | "spotlight"',
      defaultValue: '"default"',
      description: "幕布视觉风格。",
    },
    {
      name: "tone",
      type: '"neutral" | "signal"',
      defaultValue: '"neutral"',
      description: "分段进度与强调色调。",
    },
    { name: "subtitle", type: "string", defaultValue: "—", description: "底部品牌或版本说明。" },
    {
      name: "durationMs",
      type: "number",
      defaultValue: "2400",
      description: "总播放时长（毫秒）。",
    },
    {
      name: "fullscreen",
      type: "boolean",
      defaultValue: "true",
      description: "是否全屏覆盖；false 时嵌入父容器。",
    },
    {
      name: "skippable",
      type: "boolean",
      defaultValue: "true",
      description: "是否允许点击跳过或按 Esc 退出。",
    },
    {
      name: "labels",
      type: "Partial<IntroLoaderLabels>",
      defaultValue: "中文默认文案",
      description:
        "覆盖内部文案：skip（跳过按钮）、loading（读屏区域名称）、progress（读屏进度模板）。",
    },
    {
      name: "onComplete",
      type: "() => void",
      defaultValue: "—",
      description: "播放完毕或用户跳过时触发；未提供时不渲染跳过按钮。",
    },
  ],
  accessibility: [
    "检测到 prefers-reduced-motion: reduce 时立即触发 onComplete，跳过整段过场动画。",
    "以 role=status 的 output 播报加载进度，名称与进度模板可经 labels 覆盖。",
    "跳过按钮为原生 button，同时支持 Esc 键退出。",
  ],
};

import type { ComponentDoc } from "./registry.types";

export const AI_IMAGE_REVEAL_DOC: ComponentDoc = {
  slug: "ai-image-reveal",
  name: "AiImageReveal",
  description:
    "AI 图像生成显影组件，以柔和潜空间大气光雾与胶片微颗粒等待、低频色场凝聚以及自上而下的羽化光学合焦幕布呈现自然成图过程。",
  category: "ai",
  registryName: "ai-image-reveal",
  createdAt: "2026-11-23",
  usage: `import { AiImageReveal } from "@/components/ui/ai-image-reveal";

export function ArtworkPreview({ url, isGenerating, regenerate }: {
  url?: string;
  isGenerating: boolean;
  regenerate: () => void;
}) {
  return (
    <AiImageReveal
      src={url}
      alt="生成的艺术画面"
      generating={isGenerating}
      variant="framed"
      badge="1024×1024"
      showReplayButton
      onRetry={regenerate}
      onReveal={() => console.log("显影完成")}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "潜空间凝聚与羽化光学显影",
      description:
        "自动采样目标图像低频色场并以羽化梯度自上而下无接缝合焦显影，支持画廊相框、角标与内联重播。",
      file: "ai-image-reveal/basic.tsx",
    },
    {
      slug: "generating",
      name: "异步光雾等待态到显影完成",
      description:
        "传入 generating 展示柔和潜空间大气光雾与胶片微颗粒，图像就绪后无缝进入羽化显影流程。",
      file: "ai-image-reveal/generating.tsx",
      directory: false,
    },
    {
      slug: "gallery",
      name: "画廊卡片与自定义操作槽",
      description: "结合 variant='framed'、radius='xl' 与 actions 槽提供下载/操作悬浮胶囊。",
      file: "ai-image-reveal/gallery.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "src",
      type: "string | null",
      defaultValue: "—",
      description:
        "目标图像地址（仅允许相对路径、http/https、blob 与安全 image data URI）；留空时保持等待态。",
    },
    {
      name: "alt",
      type: "string",
      defaultValue: "必填",
      description: "图像无障碍替代描述文本。",
    },
    {
      name: "generating",
      type: "boolean",
      defaultValue: "!src",
      description: "是否强制处于潜空间光雾等待态。",
    },
    {
      name: "variant",
      type: '"default" | "framed" | "glass"',
      defaultValue: '"default"',
      description: "外框展示风格变体。",
    },
    {
      name: "radius",
      type: '"md" | "lg" | "xl"',
      defaultValue: '"lg"',
      description: "画幅圆角等级。",
    },
    {
      name: "badge",
      type: "ReactNode",
      defaultValue: "—",
      description: "左上角磨砂参数角标（如分辨率或模型标识）。",
    },
    {
      name: "showReplayButton",
      type: "boolean",
      defaultValue: "false",
      description: "显影完成后是否在右上角显示内联重播按钮。",
    },
    {
      name: "actions",
      type: "ReactNode",
      defaultValue: "—",
      description: "显影完成后悬浮于右下角的自定义操作槽。",
    },
    {
      name: "aspectRatio",
      type: "number",
      defaultValue: "1",
      description: "画布宽高比（宽 / 高）。",
    },
    {
      name: "prompt",
      type: "ReactNode",
      defaultValue: "—",
      description: "展示在画幅下方的提示词说明（figcaption）。",
    },
    {
      name: "generatingLabel",
      type: "string",
      defaultValue: "labels.generating",
      description: "显式覆盖等待态状态胶囊文案。",
    },
    {
      name: "labels",
      type: "Partial<AiImageRevealLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖等待文案、错误提示、重播/重试按钮文本与读屏播报。",
    },
    {
      name: "colors",
      type: "string[]",
      defaultValue: "按主题自动匹配",
      description: "等待态光雾调色板（#rrggbb 数组）。",
    },
    {
      name: "density",
      type: "number",
      defaultValue: "1",
      description: "低频潜空间采样密度倍率。",
    },
    {
      name: "duration",
      type: "number",
      defaultValue: "2.4",
      description: "粒子聚拢至高清合焦的显影总时长（秒）。",
    },
    {
      name: "crossOrigin",
      type: '"anonymous" | "use-credentials" | ""',
      defaultValue: '"anonymous"',
      description: "图像跨域请求属性。",
    },
    {
      name: "onReveal",
      type: "() => void",
      defaultValue: "—",
      description: "显影动画完全结束时触发。",
    },
    {
      name: "onImageError",
      type: "() => void",
      defaultValue: "—",
      description: "图像加载失败时触发。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮，点击触发回调并重新加载。",
    },
    {
      name: "onReplay",
      type: "() => void",
      defaultValue: "—",
      description: "点击重播按钮时触发。",
    },
    {
      name: "onPhaseChange",
      type: "(phase: AiImageRevealPhase) => void",
      defaultValue: "—",
      description: "显影阶段（idle / gather / refine / done / error）变化时触发。",
    },
  ],
  accessibility: [
    '使用语义化 <figure> / <figcaption> 与 <output aria-live="polite"> 播报生成进度。',
    "检测到 prefers-reduced-motion 时跳过粒子与模糊滤镜，以轻柔脉冲占位并平滑淡入。",
    "错误态通过 role=alert 播报，图片地址校验仅放行安全协议。",
  ],
};

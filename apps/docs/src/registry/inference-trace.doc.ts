/**
 * InferenceTrace 的文档数据：示例清单、API 表格、可访问性说明。
 */
import InferenceTraceBasicDemo from "@/demos/inference-trace/basic";
import InferenceTraceClassicDemo from "@/demos/inference-trace/classic";
import InferenceTraceColdVsWarmDemo from "@/demos/inference-trace/cold-vs-warm";
import type { ComponentDoc } from "./registry.types";

export const INFERENCE_TRACE_DOC: ComponentDoc = {
  slug: "inference-trace",
  name: "Inference Trace",
  description:
    "将本地模型单次推理请求的权重加载、分词、预填充、KV 缓存、解码与流式输出绘制在同一时间轴瀑布图中，直观展示首字延迟（TTFT）与吞吐速率（tok/s）。",
  category: "ai",
  registryName: "inference-trace",
  dependencies: ["motion", "lucide-react", "clsx", "tailwind-merge"],
  usage: `import { InferenceTrace } from "@/components/ui/inference-trace";

export function Demo() {
  return (
    <InferenceTrace
      model={{ name: "Llama 3.1 8B", detail: "Q4_K_M · MacBook Pro M3 Max" }}
      steps={[
        { id: "load", label: "加载权重", detail: "4.9 GB", start: 0, end: 820, kind: "load" },
        { id: "prefill", label: "预填充", detail: "1,240 tokens", start: 842, end: 1190, kind: "prefill" },
        { id: "decode", label: "解码生成", detail: "187 tokens", start: 1190, end: 5600, kind: "decode" },
      ]}
      firstToken={1190}
      tokens={187}
      speed={43.1}
    />
  );
}`,
  createdAt: "2026-12-20",
  specimens: [
    {
      slug: "basic",
      name: "Clean · 本地模型推理瀑布图与实时重播",
      description:
        'surface="clean" 风格：6 阶段同轴瀑布条、蓝色首字参考虚线、分段解码条纹、运行中扫光光标与底部 TTFT / tok/s / Token 汇总栏，支持切换生成中状态或实时重播。',
      file: "inference-trace/basic.tsx",
      Demo: InferenceTraceBasicDemo,
    },
    {
      slug: "classic",
      name: "Classic · 胶囊状态徽章与圆润瀑布条",
      description:
        'surface="classic" 风格：16px 卡片圆角、34px 模型图标框、胶囊形完成状态徽章与 11px 胶囊圆角瀑布条。',
      file: "inference-trace/classic.tsx",
      Demo: InferenceTraceClassicDemo,
      directory: false,
    },
    {
      slug: "cold-vs-warm",
      name: "固定时间轴 · 冷启动与热缓存对比",
      description:
        "通过固定 span={7000} 锁定时间刻度尺，直观对比首次加载权重与显存常驻热缓存下的首字延迟与解码吞吐差异。",
      file: "inference-trace/cold-vs-warm.tsx",
      Demo: InferenceTraceColdVsWarmDemo,
      directory: false,
    },
  ],
  api: [
    {
      name: "model",
      type: "{ name: string; detail?: string; icon?: ReactNode }",
      defaultValue: "必填",
      description: "模型标识：名称、量化与硬件副文案、厂商图标。",
    },
    {
      name: "steps",
      type: "InferenceTraceStep[]",
      defaultValue: "必填",
      description:
        '推理阶段数组：id、label、start/end（毫秒）、detail 与 kind（"load" | "tokenize" | "prefill" | "cache" | "decode" | "stream" | "other"）。',
    },
    {
      name: "now",
      type: "number",
      defaultValue: "全部阶段最大结束时间",
      description:
        "请求当前已进行的毫秒数；驱动 waiting / running / done 三态与右上角状态徽章计时。",
    },
    {
      name: "span",
      type: "number",
      defaultValue: "自动向上取整",
      description: "时间轴总跨度（毫秒）；在实时生成或对比场景中可保持刻度尺稳定不跳动。",
    },
    {
      name: "firstToken / tokens / speed",
      type: "number / number / number",
      defaultValue: "—",
      description: "首字延迟（毫秒）、已生成 token 数与每秒输出速率（tok/s）。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "双视觉表面：clean 为轻量圆角条带，classic 为胶囊徽章与圆润条带。",
    },
    {
      name: "title / labels",
      type: "string / InferenceTraceLabels",
      defaultValue: '"推理轨迹" / 中文默认文案',
      description: "section 区域的无障碍名称与状态/指标文案定制。",
    },
  ],
  accessibility: [
    "根元素使用 article 语义容器配合可定制 aria-label，避免多实例页面触发地标重名，阶段列表采用语义化无序列表呈现。",
    "所有装饰图标与时间轴参考线标记 aria-hidden，数据文本启用 tabular-nums 等宽数字对齐。",
    "容器查询自动适配窄屏（<= 420px 时瀑布条折行铺满，避免内容裁剪或横向溢出）。",
    "状态徽章弹性入场与运行中扫光光标遵循 prefers-reduced-motion 降级。",
  ],
};

import type { ComponentDoc } from "./registry.types";

export const CONTEXT_RELAY_DOC: ComponentDoc = {
  slug: "context-relay",
  name: "Context Relay",
  description:
    "上下文满载接力泳道：展示智能体逐项处理任务队列直至上下文接近警戒阈值，自动凝练交接摘要并唤醒新实例跨泳道无缝承接剩余任务。",
  category: "ai",
  registryName: "context-relay",
  createdAt: "2026-12-24",
  usage: `import { ContextRelay, type ContextRelayData } from "@/components/ui/context-relay";

export function Example({ data }: { data: ContextRelayData }) {
  return <ContextRelay data={data} />;
}`,
  specimens: [
    {
      slug: "basic",
      name: "自动循环上下文接力演练（默认）",
      description:
        "完整呈现调研实例 #1 推进任务队列、上下文突破 80% 警戒线点亮交接流光、凝练 3.1k 交接摘要唤醒调研实例 #2 并跨泳道迁移剩余任务的全流程，支持分阶段切换与重播。",
      file: "context-relay/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic 显式边框表面",
      description:
        "通过 surface='classic' 切换为显式边框卡片与虚线待命槽，适配边框层级清晰的控制台布局。",
      file: "context-relay/classic.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 正常、加载、空态与错误重试",
      description: "通过 status 切换加载骨架、空态占位以及附带重试回调的错误视图。",
      file: "context-relay/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 外部调度负载适配与自定义阈值",
      description: "通过 adapter 映射自有会话调度结构，并结合 warnAt 调整上下文警戒线位置。",
      file: "context-relay/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data / adapter",
      type: "ContextRelayData | TSource",
      defaultValue: "—",
      description:
        "完整接力数据 { instances, tasks, handoffs? }；传入 adapter 可适配外部接口结构，也可直接透传 instances / tasks / handoffs。",
    },
    {
      name: "slots",
      type: "number",
      defaultValue: "2",
      description: "最小展示的水平泳道槽位数（1~4），未占用槽位自动渲染待命空槽。",
    },
    {
      name: "warnAt",
      type: "number",
      defaultValue: "0.8",
      description: "上下文进度条警戒阈值比例（0.1~0.95），超过时进度条转橙并点亮跨泳道交接连线。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "切换发丝阴影通透表面（clean）或显式边框容器（classic）。",
    },
    {
      name: "status / error / onRetry",
      type: "DataStatus / ReactNode / () => void",
      defaultValue: "按数据推导",
      description:
        "加载、空态与错误重试视图配置，支持 loadingState / emptyState / errorState 覆盖。",
    },
    {
      name: "labels",
      type: "Partial<ContextRelayLabels>",
      defaultValue: "简体中文默认文案",
      description: "覆盖泳道区域标签、待命提示、交接胶囊、交接摘要与状态徽章等全部内置文案。",
    },
  ],
  accessibility: [
    "泳道容器、队列托盘与卡片均使用原生 <section>、<article>、<ul>/<li> 与 <output> 语义元素，不在 <div> 上附加冗余角色。",
    "所有装饰性点阵头像、来源图标与交接连线 SVG 标记 aria-hidden='true'，使用清洗后的 useId() 隔离 SVG 渐变标识。",
    "文本扫掠微光、旋转环、点阵呼吸与交接连线流光均遵循 prefers-reduced-motion，减弱动态偏好下同步禁用跨泳道布局位移动画。",
  ],
};

import type { ComponentDoc } from "./registry.types";

export const AI_ANSWER_DOC: ComponentDoc = {
  slug: "ai-answer",
  name: "AI Answer",
  description:
    "检索增强 AI 回答卡片：展示提问标题、顶部参考来源卡片行与溢出计数、阶段状态流光提示、流式结构化正文与可悬停双向高亮内联引用芯片、相关追问列表及底栏反馈抽屉。",
  category: "ai",
  registryName: "ai-answer",
  createdAt: "2026-12-24",
  usage: `import { AiAnswer, type AiAnswerData } from "@/components/ui/ai-answer";

export function Example({ data }: { data: AiAnswerData }) {
  return (
    <AiAnswer
      data={data}
      onFollowUp={(question) => console.log("follow-up:", question)}
      onFeedback={(rating, reason) => console.log("feedback:", rating, reason)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "完整检索回答、双向引用高亮与流式追问（默认）",
      description:
        "完整展示 6 份参考来源（3 张来源卡 +「+3 更多」溢出块）、悬停或聚焦引用芯片弹出预览浮层并与顶部来源双向高亮；点击相关追问或重新生成按钮可真实演示阅读来源至流式撰写的全过程，并支持随时点击停止中断。",
      file: "ai-answer/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic 显式边框与无框对话流模式",
      description:
        "对比 Classic 表面显式边框浮卡与 framed={false} 无背景无阴影模式，后者可直接融入聊天消息流。",
      file: "ai-answer/classic.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 正常、加载、空态与错误重试",
      description: "通过 status 切换加载骨架、空内容提示与附带重试按钮的错误视图。",
      file: "ai-answer/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 外部检索接口负载适配",
      description: "通过 adapter 将自有检索问答响应结构映射为组件标准数据模型。",
      file: "ai-answer/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data / adapter",
      type: "AiAnswerData | TSource",
      defaultValue: "—",
      description:
        "包含 question、answer、sources、followUps、durationText 与 phase 的回答数据，或配合 adapter 映射外部接口响应。",
    },
    {
      name: "surface / framed",
      type: '"clean" | "classic" / boolean',
      defaultValue: '"clean" / true',
      description:
        "切换通透微阴影浮卡（clean）或显式边框容器（classic）；framed 为 false 时移除背景与阴影直接融入对话流。",
    },
    {
      name: "streaming / animate / speed",
      type: "boolean / boolean / number",
      defaultValue: "false / false / 38",
      description: "控制阅读与撰写阶段流式输出与词元模糊淡入动效；speed 指定每秒显示词元速率。",
    },
    {
      name: "onFollowUp / onRegenerate / onStop",
      type: "(question: string) => void / () => void / () => void",
      defaultValue: "—",
      description: "点击相关追问、底栏重新生成及流式进行中点击停止按钮时触发的回调。",
    },
    {
      name: "onFeedback / onCopy / feedbackReasons",
      type: "(rating, reason?) => void / (text: string) => void / readonly string[]",
      defaultValue: "— / — / 4 项中文默认原因",
      description: "赞/踩互斥反馈与原因抽屉选择回调、复制纯文本回调及自定义需改进原因列表。",
    },
    {
      name: "status / error / onRetry",
      type: "DataStatus / ReactNode / () => void",
      defaultValue: "按数据推导",
      description: "数据加载、空态与错误重试视图配置，由 DataState 统一承载。",
    },
    {
      name: "labels",
      type: "Partial<AiAnswerLabels>",
      defaultValue: "简体中文默认文案",
      description: "覆盖阶段提示、按钮无障碍标签、状态提示与默认生成耗时文案。",
    },
  ],
  accessibility: [
    "来源卡片行使用语义化 <ul>/<li> 结构，外链经协议白名单校验（仅允许 http:/https:），非法协议退化为不可跳转控件并拦截危险链接。",
    '内联引用芯片均为原生 <button type="button">，悬停或聚焦时展示来源预览浮层并同步高亮对应来源卡，按 Escape 立即关闭浮层并将焦点还给芯片。',
    '底栏状态文案使用原生 <output aria-live="polite"> 播报复制、反馈感谢与已停止状态；有帮助与需改进按钮使用互斥 aria-pressed 属性。',
    "双星闪烁、阶段流光、流式词元模糊淡入、呼吸游标与反馈抽屉过渡均遵循 prefers-reduced-motion 偏好设置。",
  ],
};

import type { ComponentDoc } from "./registry.types";

export const RESPONSE_STREAM_DOC: ComponentDoc = {
  slug: "response-stream",
  name: "Response Stream",
  category: "ai",
  registryName: "response-stream",
  createdAt: "2026-12-19",
  description:
    "在单条 AI 回答内完整呈现流式生成、暂停续写、失败重试与完成态，支持 data / adapter 适配、加载/空/错误状态、纠偏/排队指令芯片、转向分隔线、代码块复制与生成速率统计。",
  usage: `import { ResponseStream, type ResponseStreamData } from "@/components/ui/response-stream";

interface CompletionRecord {
  id: string;
  body: string;
  state: "streaming" | "stopped" | "failed" | "done";
  tokens: number;
  ms: number;
}

const toStreamData = (record: CompletionRecord): ResponseStreamData => ({
  text: record.body,
  streamStatus: record.state,
  meta: { tokens: record.tokens, ms: record.ms },
});

export function AssistantReply({ record, isLoading, error, refetch, onStop }: {
  record?: CompletionRecord;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  onStop: () => void;
}) {
  return (
    <ResponseStream
      agent={{ id: "compass", name: "Compass" }}
      data={record}
      adapter={toStreamData}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onStop={onStop}
      showRate
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "流式生成、纠偏与续写",
      description:
        "完整演示生成中、纠偏芯片出现、转向分隔线插入、下一条排队以及完成态统计；可随时按 Esc 停止或补充指令。",
      file: "response-stream/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动内容区域的加载骨架、空态与带重试的错误态；回答者标题栏在非成功态保持可见。",
      file: "response-stream/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有补全接口结构",
      description: "通过 adapter 将后端补全响应转换为 ResponseStreamData，并演示 labels 覆盖。",
      file: "response-stream/adapter.tsx",
      directory: false,
    },
    {
      slug: "classic",
      name: "Classic · 代码块与速率统计",
      description: "采用胶囊圆角外观，展示围栏代码块独立复制、行内代码、反馈按钮与 tokens/s 速率。",
      file: "response-stream/classic.tsx",
      directory: false,
    },
    {
      slug: "extensions",
      name: "状态切换与多条指令折叠",
      description: "手动切换四种生命周期状态，演示失败重试、多于三条指令的展开折叠与内联纠偏输入。",
      file: "response-stream/extensions.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "ResponseStreamData | TSource",
      defaultValue: "—",
      description:
        "回答内容模型（text、streamStatus、steer、bends、agent、meta、error）；缺省时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => ResponseStreamData",
      defaultValue: "—",
      description: "将自有补全接口结构转换为 ResponseStreamData。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有数据为 success，无数据为 empty。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: "数据错误态展示的错误信息。",
    },
    {
      name: "loadingState",
      type: "ReactNode",
      defaultValue: "骨架",
      description: "替换默认加载态。",
    },
    {
      name: "emptyState",
      type: "ReactNode",
      defaultValue: "空态卡片",
      description: "替换默认空态。",
    },
    {
      name: "errorState",
      type: "ReactNode",
      defaultValue: "错误提示",
      description: "替换默认错误态。",
    },
    {
      name: "streamStatus",
      type: '"streaming" | "stopped" | "failed" | "done"',
      defaultValue: 'data.streamStatus ?? "done"',
      description: "覆盖回答生成生命周期状态。",
    },
    {
      name: "agent",
      type: "ResponseAgent",
      defaultValue: "data.agent ?? Assistant",
      description: "回答者信息，左侧 3×3 像素标识根据 id 确定性生成。",
    },
    {
      name: "showRate",
      type: "boolean",
      defaultValue: "false",
      description: "开启后在统计信息中追加 tok/s 速率。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "选择简洁或胶囊外观。",
    },
    {
      name: "escToStop",
      type: "boolean",
      defaultValue: "true",
      description: "焦点不在输入框内时是否允许按 Esc 停止生成。",
    },
    {
      name: "feedback",
      type: '"up" | "down" | null',
      defaultValue: "—",
      description: "受控反馈状态。",
    },
    {
      name: "defaultFeedback",
      type: '"up" | "down" | null',
      defaultValue: "null",
      description: "非受控初始反馈状态。",
    },
    {
      name: "formatValue",
      type: '(value: number, unit: "seconds" | "tokens" | "rate") => string',
      defaultValue: "默认数值格式",
      description: "覆盖耗时、token 数量与速率格式化。",
    },
    {
      name: "labels",
      type: "Partial<ResponseStreamLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖组件内部全部文案与状态文案。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "响应数据错误态与生成失败态的重试动作。",
    },
    {
      name: "onStop",
      type: "() => void",
      defaultValue: "—",
      description: "停止流式生成回调；未提供时不渲染停止按钮。",
    },
    {
      name: "onContinue",
      type: "() => void",
      defaultValue: "—",
      description: "从当前位置续写回调；未提供时不渲染继续按钮。",
    },
    {
      name: "onDismiss",
      type: "() => void",
      defaultValue: "—",
      description: "淡出移除该条回答回调；未提供时不渲染移除按钮。",
    },
    {
      name: "onSteer",
      type: "(text: string, kind: ResponseSteerKind) => void",
      defaultValue: "—",
      description: "传入后在流式期显示内联补充指令入口。",
    },
    {
      name: "onRemoveSteer",
      type: "(id: string) => void",
      defaultValue: "—",
      description: "传入后纠偏/排队芯片显示移除按钮。",
    },
    {
      name: "onCopy",
      type: "(text: string) => void",
      defaultValue: "—",
      description: "传入后完成态显示复制回答按钮并回调全文。",
    },
    {
      name: "onRegenerate",
      type: "() => void",
      defaultValue: "—",
      description: "传入后完成态显示重新生成按钮。",
    },
    {
      name: "onFeedbackChange",
      type: "(value: ResponseFeedback) => void",
      defaultValue: "—",
      description: "反馈切换回调；传入后显示有帮助/无帮助按钮。",
    },
    {
      name: "onFeedback",
      type: "(value: ResponseFeedback) => void",
      defaultValue: "—",
      description: "反馈回调别名，与 onFeedbackChange 等价。",
    },
  ],
  accessibility: [
    '流式或加载期间根容器标记 aria-busy="true"，错误态以 role=alert 播报，读屏仅在完整句子结束或状态切换时礼貌播报。',
    "焦点不在输入框内时按 Esc 可立即停止生成；内联输入框内按 Esc 不会误触停止。",
    "可滚动代码块支持键盘聚焦（tabIndex=0）与清晰焦点环，所有操作按钮具备明确的可见文本或 aria-label。",
  ],
};

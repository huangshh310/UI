import { ResponseStreamBasic } from "@/demos/response-stream/basic";
import { ResponseStreamClassic } from "@/demos/response-stream/classic";
import { ResponseStreamExtensions } from "@/demos/response-stream/extensions";
import type { ComponentDoc } from "./registry.types";

export const RESPONSE_STREAM_DOC: ComponentDoc = {
  slug: "response-stream",
  name: "Response Stream",
  category: "ai",
  registryName: "response-stream",
  createdAt: "2026-12-19",
  dependencies: ["lucide-react", "motion", "clsx", "tailwind-merge"],
  description:
    "在单条 AI 回答内完整呈现流式生成、暂停续写、失败重试与完成态，支持纠偏/排队指令芯片、转向分隔线、代码块复制与生成速率统计。",
  usage: `import { ResponseStream } from "@/components/ui/response-stream";

export function Demo() {
  return (
    <ResponseStream
      text="建议先在内部团队开启灰度开关，观察一周后再逐步放量。"
      status="streaming"
      agent={{ id: "compass", name: "Compass" }}
      onStop={() => {}}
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
      Demo: ResponseStreamBasic,
    },
    {
      slug: "classic",
      name: "Classic · 代码块与速率统计",
      description: "采用胶囊圆角外观，展示围栏代码块独立复制、行内代码、反馈按钮与 tokens/s 速率。",
      file: "response-stream/classic.tsx",
      Demo: ResponseStreamClassic,
      directory: false,
    },
    {
      slug: "extensions",
      name: "状态切换与多条指令折叠",
      description: "手动切换四种生命周期状态，演示失败重试、多于三条指令的展开折叠与内联纠偏输入。",
      file: "response-stream/extensions.tsx",
      Demo: ResponseStreamExtensions,
      directory: false,
    },
  ],
  api: [
    {
      name: "text",
      type: "string",
      defaultValue: "必填",
      description:
        "当前已生成的回答文本；流式期间自动暂存末尾未完成的英文单词，支持代码围栏与行内代码。",
    },
    {
      name: "status",
      type: '"streaming" | "stopped" | "failed" | "done"',
      defaultValue: "必填",
      description: "回答生命周期状态，决定像素点阵动效、光标与底部操作栏内容。",
    },
    {
      name: "error",
      type: "string",
      defaultValue: "无",
      description: "失败态展示的单句错误说明。",
    },
    {
      name: "steer / bends",
      type: "ResponseSteer[] / ResponseBend[]",
      defaultValue: "无",
      description:
        "steer 展示生成期间发送的纠偏与排队芯片（超过 3 条可展开）；bends 在指定字符偏移处插入转向分隔线。",
    },
    {
      name: "agent",
      type: "{ id: string; name: string; color?: string }",
      defaultValue: "Assistant",
      description: "回答者信息，左侧 3×3 像素标识根据 id 确定性生成。",
    },
    {
      name: "meta / showRate",
      type: "{ tokens?: number; ms?: number } / boolean",
      defaultValue: "无 / false",
      description: "完成态展示耗时与 token 数，开启 showRate 后追加 tok/s 速率。",
    },
    {
      name: "onStop / onContinue / onRetry / onDismiss",
      type: "() => void",
      defaultValue: "无",
      description: "分别响应停止、从当前词续写、失败原地重试与淡出移除。",
    },
    {
      name: "onSteer / onRemoveSteer",
      type: "(text, kind) => void / (id) => void",
      defaultValue: "无",
      description:
        "传入 onSteer 后在流式期显示内联补充指令入口；传入 onRemoveSteer 后芯片支持移除。",
    },
    {
      name: "onCopy / onRegenerate / onFeedback",
      type: "(text) => void / () => void / (value) => void",
      defaultValue: "无",
      description: "完成态复制回调、可选重新生成按钮与有帮助/无帮助反馈开关。",
    },
    {
      name: "escToStop / surface",
      type: 'boolean / "clean" | "classic"',
      defaultValue: 'true / "clean"',
      description: "控制焦点不在输入框时是否允许按 Esc 停止，以及选择简洁或胶囊外观。",
    },
  ],
  accessibility: [
    '流式期间根容器标记 aria-busy="true"，读屏仅在完整句子结束或状态切换时礼貌播报，不逐词打断。',
    "焦点不在输入框内时按 Esc 可立即停止生成；内联输入框内按 Esc 不会误触停止。",
    "可滚动代码块支持键盘聚焦（tabIndex=0）与清晰焦点环，所有操作按钮具备明确的可见文本或 aria-label。",
  ],
};

/**
 * Prompt Input 的文档数据。
 */
import type { ComponentDoc } from "./registry.types";

export const PROMPT_INPUT_DOC: ComponentDoc = {
  slug: "prompt-input",
  name: "Prompt Input",
  description:
    "面向 AI 对话与指令工作流的极简多模态输入器：支持受控与非受控文本/模型选择、斜杠命令面板、@ 上下文与附件标签、disabled/readOnly/required/error 表单契约、文案覆盖、流式入队与复合子部件拼装。",
  category: "ai",
  registryName: "prompt-input",
  usage: `import { PromptInput } from "@/components/ui/prompt-input";
import { useState } from "react";

export function ChatComposer({ onSend }: { onSend: (text: string) => void }) {
  const [draft, setDraft] = useState("");
  return (
    <PromptInput
      variant="elevated"
      value={draft}
      onValueChange={setDraft}
      onSubmit={(text) => {
        onSend(text);
        setDraft("");
      }}
      placeholder="输入问题，或键入 / 呼出指令…"
      required
    />
  );
}`,
  createdAt: "2026-11-22",
  specimens: [
    {
      slug: "prompt-input-basic",
      name: "AI 指令输入器",
      description: "自动增高文本框、斜杠指令、附件移除、模型切换胶囊、快捷提示词与生成中停止状态。",
      file: "prompt-input/basic.tsx",
    },
    {
      slug: "prompt-tray",
      name: "PromptTray · 顶部附件托盘、模式菜单与深度思考状态",
      description:
        "同心圆角托盘在写作区上方收纳文件/图像/语音/折叠粘贴胶囊；+ 菜单集成搜索、工作模式、联网搜索与深度思考开关；支持语音备忘录制、分组模型选择器与仅在深度思考下显示耗时的思考状态行。",
      file: "prompt-input/prompt-tray.tsx",
      directory: false,
    },
    {
      slug: "variants",
      name: "视觉变体、顶部建议条与错误态",
      description:
        '展示 elevated 悬浮条、filled 紧凑态、suggestionsPosition="top" 与 error 校验提示。',
      file: "prompt-input/variants.tsx",
      directory: false,
    },
    {
      slug: "compound",
      name: "复合子部件拼装与流式入队",
      description:
        "使用 Header / Textarea / Footer / Tools / Submit 自由组合工具开关与 onQueue 追问入队。",
      file: "prompt-input/compound.tsx",
      directory: false,
    },
    {
      slug: "streaming",
      name: "流式生成态与一键停止控制",
      description: '演示 status="streaming" 时发送按钮切换为停止控制按钮的交互闭环。',
      file: "prompt-input/streaming.tsx",
      directory: false,
    },
  ],
  api: [
    { name: "value", type: "string", defaultValue: "—", description: "受控输入文本内容。" },
    {
      name: "defaultValue",
      type: "string",
      defaultValue: '""',
      description: "非受控初始文本内容。",
    },
    {
      name: "status",
      type: '"idle" | "submitting" | "streaming" | "disabled"',
      defaultValue: '"idle"',
      description: "运行状态；streaming 无草稿时切换为停止按钮，传入 onQueue 时可继续入队。",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用输入、模型胶囊、建议词与提交操作。",
    },
    {
      name: "readOnly",
      type: "boolean",
      defaultValue: "false",
      description: "只读模式：允许选中与复制内容，禁止编辑与提交。",
    },
    {
      name: "required",
      type: "boolean",
      defaultValue: "false",
      description: "标记内部多行输入框为必填字段。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: "校验或请求失败错误提示（以 role=alert 播报并设置 aria-invalid）。",
    },
    {
      name: "hint",
      type: "ReactNode",
      defaultValue: "—",
      description: "卡片下方的键盘辅助说明（无 error 时展示）。",
    },
    {
      name: "placeholder",
      type: "string",
      defaultValue: "labels.placeholder",
      description: "输入框占位提示文案。",
    },
    {
      name: "maxLength",
      type: "number",
      defaultValue: "—",
      description: "最大字符数，传入时在工具栏显示字数统计。",
    },
    {
      name: "variant",
      type: '"default" | "filled" | "elevated"',
      defaultValue: '"default"',
      description: "输入器外壳视觉风格。",
    },
    {
      name: "size",
      type: '"sm" | "md" | "lg"',
      defaultValue: '"md"',
      description: "内边距与输入区尺寸密度。",
    },
    { name: "radius", type: '"lg" | "xl"', defaultValue: '"xl"', description: "外壳圆角等级。" },
    {
      name: "attachments",
      type: "PromptAttachment[]",
      defaultValue: "[]",
      description: "已附加文件列表。",
    },
    {
      name: "contextRefs",
      type: "PromptContextRef[]",
      defaultValue: "[]",
      description: "已关联的 @ 上下文引用胶囊列表。",
    },
    {
      name: "slashCommands",
      type: "PromptSlashCommand[]",
      defaultValue: "[]",
      description: "输入 / 前缀时呼出的快捷指令列表。",
    },
    {
      name: "models",
      type: "PromptModelOption[]",
      defaultValue: "[]",
      description: "底部工具栏可选模型/模式胶囊列表。",
    },
    {
      name: "selectedModel",
      type: "string",
      defaultValue: "—",
      description: "受控当前选中的模型 ID。",
    },
    {
      name: "defaultSelectedModel",
      type: "string",
      defaultValue: "models[0].id",
      description: "非受控初始选中的模型 ID。",
    },
    {
      name: "suggestions",
      type: "string[]",
      defaultValue: "[]",
      description: "快捷提示词建议列表。",
    },
    {
      name: "suggestionsPosition",
      type: '"bottom" | "top"',
      defaultValue: '"bottom"',
      description: "快捷提示词建议条位置。",
    },
    {
      name: "toolbarLeft",
      type: "ReactNode",
      defaultValue: "—",
      description: "底部工具栏左侧自定义插槽。",
    },
    {
      name: "toolbarRight",
      type: "ReactNode",
      defaultValue: "—",
      description: "底部工具栏右侧附加插槽（位于发送按钮左侧）。",
    },
    {
      name: "labels",
      type: "Partial<PromptInputLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖组件内所有用户可见文案与按钮无障碍名称。",
    },
    {
      name: "onValueChange",
      type: "(value: string) => void",
      defaultValue: "—",
      description: "输入文本内容变化时触发。",
    },
    {
      name: "onSubmit",
      type: "(value: string) => void",
      defaultValue: "—",
      description: "提交指令回调；与 onQueue 均未提供时不渲染默认发送按钮。",
    },
    {
      name: "onQueue",
      type: "(value: string) => void",
      defaultValue: "—",
      description: "streaming 状态下输入非空文本加入待发队列的回调。",
    },
    {
      name: "onStop",
      type: "() => void",
      defaultValue: "—",
      description: "streaming 状态下点击停止生成按钮的回调；未提供时不渲染停止按钮。",
    },
    {
      name: "onAttach",
      type: "() => void",
      defaultValue: "—",
      description: "点击添加附件按钮的回调；未提供时不渲染附件按钮。",
    },
    {
      name: "onRemoveAttachment",
      type: "(id: string) => void",
      defaultValue: "—",
      description: "点击附件芯片移除按钮的回调；未提供时不渲染移除按钮。",
    },
    {
      name: "onRemoveContextRef",
      type: "(id: string) => void",
      defaultValue: "—",
      description: "点击上下文标签移除按钮的回调；未提供时不渲染移除按钮。",
    },
    {
      name: "onSelectSlashCommand",
      type: "(cmd: PromptSlashCommand) => void",
      defaultValue: "—",
      description: "选中斜杠指令时触发。",
    },
    {
      name: "onModelChange",
      type: "(id: string) => void",
      defaultValue: "—",
      description: "切换模型胶囊时触发。",
    },
    {
      name: "onSelectSuggestion",
      type: "(text: string) => void",
      defaultValue: "—",
      description: "点击快捷提示词时触发。",
    },
    {
      name: "modes / files",
      type: "readonly PromptTrayMode[] / PromptTrayFile[]",
      defaultValue: "[]",
      description: "PromptTray `+` 菜单工作模式与顶部托盘附件胶囊列表（file/image/voice/paste）。",
    },
    {
      name: "web / think / busy / voice / limit",
      type: "boolean / number",
      defaultValue: "false / true",
      description: "PromptTray 联网搜索、深度思考（含计时）、生成中停止、语音录制与字数上限控制。",
    },
    {
      name: "onSend / handleRef",
      type: "(msg: PromptTrayMessage) => void / Ref<PromptTrayHandle>",
      defaultValue: "—",
      description: "PromptTray 提交载荷回调与命令式句柄（type/attach/mode/send/stop/focus）。",
    },
  ],
  accessibility: [
    "Enter 提交严格检测 nativeEvent.isComposing，中文/日文输入法选词回车绝不误发。",
    "所有图标按钮（添加附件、移除附件、发送、停止）均具备可覆盖的 aria-label；模型胶囊使用 aria-pressed 声明当前选中项。",
    "PromptTray 附件胶囊支持左右方向键切换、Backspace/Delete 删除、Esc 返回输入框；+ 菜单开关使用 role=switch，模型下拉使用 role=menu / role=menuitemradio，思考状态以 output 播报。",
    '支持 disabled、readOnly、required 与 error（role="alert" + aria-invalid + aria-describedby），聚焦采用统一单层清晰焦点环。',
  ],
};

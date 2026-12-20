/**
 * ToolCallLine 的文档数据：示例清单、API 表格、可访问性说明。
 */
import type { ComponentDoc } from "./registry.types";

export const TOOL_CALL_LINE_DOC: ComponentDoc = {
  slug: "tool-call-line",
  name: "ToolCallLine",
  description:
    "transcript 单行「动词+宾语」语言的工具调用行：动词时态即生命周期（Running→Ran），进行中扫光、行尾秒级计时直写 DOM 不重渲染，错误态 destructive 收尾；ToolCallLineGroup 把连续调用折叠成「Ran 2 commands, Edited 1 file」汇总行。与卡片形态的 AiToolCall 互补。",
  category: "ai",
  registryName: "tool-call-line",
  usage: `import { ToolCallLine, ToolCallLineGroup } from "@/components/ui/tool-call-line";

export function Demo() {
  return (
    <div>
      <ToolCallLine verb="search" object="cursor pagination" status="done" />
      <ToolCallLine
        verb="edit"
        object="src/pager.ts"
        status="error"
        labels={{ verb: (verb, status) => t(\`tool.\${verb}.\${status}\`) }}
      />
      <ToolCallLine verb="run" object="pnpm test" status="running" startedAt={startedAt} />
      <ToolCallLineGroup
        items={[
          { verb: "run", object: "pnpm test", status: "done" },
          { verb: "run", object: "pnpm build", status: "done" },
          { verb: "edit", object: "src/pager.ts", status: "done" },
        ]}
      />
    </div>
  );
}`,
  createdAt: "2026-12-12",
  specimens: [
    {
      slug: "basic",
      name: "动词×状态矩阵与走字计时",
      description:
        "七种内置动词的进行时/过去时/失败收尾形态三列对照，右上角切换中英文案；计时实时走字，「重新运行」观察时态与扫光随状态翻转；底部经 labels 接入日文动词表。",
      file: "tool-call-line/basic.tsx",
    },
    {
      slug: "agent-run",
      name: "自动播放的 agent transcript",
      description:
        "工具调用按真实节奏逐条出现：进行中扫光走秒、完成翻转过去时、第 7 步失败后第 9 步复测成功；折叠开关把相邻同动词行折叠成汇总行。",
      file: "tool-call-line/agent-run.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "verb",
      type: '"run" | "search" | "read" | "write" | "edit" | "think" | "other"',
      defaultValue: "—（必填）",
      description:
        "动作动词键：决定内置时态文案（Running/Ran/Failed to run）与行首默认图标；other 用于未覆盖的工具类别。",
    },
    {
      name: "object",
      type: "string",
      defaultValue: "—",
      description: "动作宾语（命令、文件路径、检索目标等），省略时只渲染动词。",
    },
    {
      name: "status",
      type: '"running" | "done" | "error"',
      defaultValue: "—（必填）",
      description:
        "生命周期状态：running 用进行时态并启用扫光，done 用过去时态，error 用失败收尾形态并以 destructive 着色。",
    },
    {
      name: "startedAt",
      type: "number",
      defaultValue: "—",
      description:
        "计时起点毫秒时间戳。传入后行尾渲染秒级走字计时（running 时走字、done/error 定格），共享单条秒级 tick 直写 DOM，不触发重渲染。",
    },
    {
      name: "meta",
      type: "string",
      defaultValue: "—",
      description: "行尾静态 meta 文本（如耗时、文件数），与计时共存时追加在计时之后。",
    },
    {
      name: "icon",
      type: "ComponentType",
      defaultValue: "动词对应的默认图标",
      description: "覆盖行首图标（lucide 风格组件）；error 状态的错误图标优先于一切。",
    },
    {
      name: "locale",
      type: '"en" | "zh"',
      defaultValue: '"en"',
      description:
        "文案语言：时态表与汇总句式按语言切换（「正在编辑/已编辑」对应 Editing/Edited）。",
    },
    {
      name: "labels",
      type: "Partial<ToolCallLineLabels>",
      defaultValue: "按 locale 取内置时态表",
      description:
        "覆盖行首动词文案：verb(verb, status) 返回该动词在当前状态下的文案，优先于 locale，可接入任意语言。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "根节点附加类名；其余 div 原生属性透传到根节点。",
    },
    {
      name: "ToolCallLineGroup.items",
      type: "ToolCallSummaryItem[]",
      defaultValue: "—",
      description:
        "被折叠成一行汇总的连续调用记录。组内含 error 条目整行 destructive 并追加失败计数后缀，含 running 条目则以进行时单列一段并启用扫光。",
    },
    {
      name: "ToolCallLineGroup.icon",
      type: "ComponentType",
      defaultValue: "ListCollapse",
      description: "覆盖汇总行图标；含 error 条目时错误图标优先。",
    },
    {
      name: "ToolCallLineGroup.locale",
      type: '"en" | "zh"',
      defaultValue: '"en"',
      description: "汇总句式语言。",
    },
    {
      name: "ToolCallLineGroup.labels",
      type: "Partial<ToolCallLineGroupLabels>",
      defaultValue: "按 locale 取内置汇总句式",
      description: "覆盖汇总文本：summary(items) 返回整行文案，状态着色与扫光仍按条目推导。",
    },
  ],
  accessibility: [
    "行内容本身是文本（动词+宾语），屏幕阅读器自然朗读，不需要额外播报角色。",
    "计时文本装饰性不播报：aria-hidden 的直写 DOM 节点，内容变化不触发任何 live region 行为。",
    "扫光动画由 Shimmer 承载，遵循 prefers-reduced-motion 降级为静态文字；行色对比度使用 muted/foreground/destructive 令牌，深浅主题自动达标。",
    "错误态除颜色外还有独立图标（CircleAlert）与失败动词形态（Failed to run/运行失败）双重编码，不依赖颜色单通道。",
  ],
};

import ContextMapBasicDemo from "@/demos/context-map/basic";
import type { ComponentDoc } from "./registry.types";

export const CONTEXT_MAP_DOC: ComponentDoc = {
  slug: "context-map",
  name: "Context Map",
  description:
    "用矩形树图展示上下文窗口被系统提示、工具、记忆、文件与对话占用的比例：tile 面积正比 token 数、按类别取 pastel 配色，数据变化时以 300ms 过渡平滑滑动、用量数字滚动补间；支持嵌套子块、压缩前后对照与斜纹空闲区。",
  category: "ai",
  registryName: "context-map",
  dependencies: ["lucide-react"],
  createdAt: "2026-12-12",
  usage: `import { ContextMap } from "@/components/ui/context-map";

export function Example() {
  return (
    <ContextMap
      limit={200_000}
      model="Opus 5.5"
      blocks={[
        { id: "system", label: "系统提示", kind: "system", tokens: 12800 },
        { id: "files", label: "检索文档", kind: "file", tokens: 24600 },
      ]}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "对话增长与手动压缩",
      description:
        "「添加一轮对话」让对话与工具结果块增长、布局平滑滑动、用量数字滚动；「立即压缩」先让早期对话闪烁，随后合并为小块摘要，释放的空间回到斜纹空闲区；检索文档块内嵌套两份源码子块。",
      file: "context-map/basic.tsx",
      Demo: ContextMapBasicDemo,
    },
  ],
  api: [
    {
      name: "blocks",
      type: "ContextMapBlock[]",
      defaultValue: "必填",
      description:
        "内容块数组，含 label、kind、tokens 与 detail；children 在父块内部嵌套切分，compacting 让块在压缩过渡中闪烁",
    },
    {
      name: "limit",
      type: "number",
      defaultValue: "必填",
      description: "窗口上限 token",
    },
    { name: "model", type: "string", defaultValue: "—", description: "模型标识" },
    { name: "modelIcon", type: "ReactNode", defaultValue: "—", description: "模型图标" },
    {
      name: "compaction",
      type: "ContextMapCompaction",
      defaultValue: "—",
      description: "压缩前后的内容块与可选 saved；提供后显示对照切换",
    },
    {
      name: "view",
      type: '"before" | "after"',
      defaultValue: "—",
      description: "受控对照视图",
    },
    {
      name: "defaultView",
      type: '"before" | "after"',
      defaultValue: '"after"',
      description: "非受控初始视图",
    },
    {
      name: "onViewChange",
      type: "(view: ContextMapView) => void",
      defaultValue: "—",
      description: "对照视图切换时触发",
    },
    {
      name: "onSelect",
      type: "(blockId: string) => void",
      defaultValue: "—",
      description: "选中内容块时触发",
    },
    { name: "title", type: "string", defaultValue: '"上下文"', description: "面板标题" },
  ],
  accessibility: [
    "占用率使用 role=progressbar 与 aria-valuenow/valuemax，读屏可获取具体 token 数。",
    "每个内容块是原生按钮，aria-pressed 表达选中状态，可访问名称包含类型、token 与百分比。",
    "空闲区域为装饰性内容并标记 aria-hidden；色块同时显示文字与数值，不只依赖颜色。",
    "压缩对照切换使用 aria-pressed 的双按钮组；窄容器下色块仍按面积比例排布。",
    "用量数字滚动与 tile 滑动过渡在 prefers-reduced-motion 下停用或跳变；压缩中的闪烁脉冲同样遵守减少动态偏好。",
  ],
};

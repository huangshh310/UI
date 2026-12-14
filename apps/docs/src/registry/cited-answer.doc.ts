/**
 * CitedAnswer 的文档数据：示例清单、API 表格、可访问性说明。
 */
import { CitedAnswerBasic } from "@/demos/cited-answer/basic";
import { CitedAnswerPreview } from "@/demos/cited-answer/preview";
import type { ComponentDoc } from "./registry.types";

export const CITED_ANSWER_DOC: ComponentDoc = {
  slug: "cited-answer",
  name: "CitedAnswer",
  description:
    "把回答中的句子与来源逐条关联。指向引用编号即可核对出处，展开来源可以阅读、复制引文或访问原文。",
  category: "ai",
  registryName: "cited-answer",
  dependencies: ["clsx", "tailwind-merge", "lucide-react"],
  usage: `import { CitedAnswer, type CitedSegment, type CitedSource } from "@/components/ui/cited-answer";

const sources: CitedSource[] = [{
  id: "mdn",
  site: "MDN Web Docs",
  title: "HTTP 缓存",
  url: "https://developer.mozilla.org/zh-CN/docs/Web/HTTP/Guides/Caching",
  quote: "HTTP 缓存会存储与请求关联的响应，并将存储的响应复用于后续请求。",
  highlight: ["复用于后续请求"],
}];
const segments: CitedSegment[] = [
  { text: "浏览器可以复用此前缓存的响应。", cite: ["mdn"] },
  { text: "试着连续加载两次页面，对比传输量。", paragraph: true },
];

export function Demo() {
  return <CitedAnswer segments={segments} sources={sources} pagesRead={3} />;
}`,
  createdAt: "2026-12-14",
  specimens: [
    {
      slug: "basic",
      name: "逐句核对来源",
      description:
        "指向编号查看单句出处，指向来源标签查看所有引用它的句子。点击展开引文，或继续追问如何验证缓存效果。",
      file: "cited-answer/basic.tsx",
      Demo: CitedAnswerBasic,
    },
    {
      slug: "preview",
      name: "在当前页阅读",
      description: "窄栏中默认展开来源。点击“打开来源”查看补充说明，收起预览时一并隐藏说明。",
      file: "cited-answer/preview.tsx",
      Demo: CitedAnswerPreview,
      directory: false,
    },
  ],
  api: [
    {
      name: "segments",
      type: "readonly CitedSegment[]",
      defaultValue: "必填",
      description:
        "按阅读顺序传入 text。cite 列出该句引用的来源 id，paragraph 为 true 时另起一段。句首尾空白保留在高亮外。",
    },
    {
      name: "sources",
      type: "readonly CitedSource[]",
      defaultValue: "必填",
      description:
        "每项包含唯一 id、站点名 site 和标题 title，按数组顺序编号。可选 url、date、icon、引文 quote 和需逐字标记的短语数组 highlight。",
    },
    {
      name: "pagesRead",
      type: "number",
      defaultValue: "-",
      description: "检索时阅读的页数，省略时只显示来源数量。",
    },
    { name: "defaultOpen", type: "string", defaultValue: "-", description: "初始展开的来源 id。" },
    {
      name: "onPreviewChange",
      type: "(id: string | null) => void",
      defaultValue: "-",
      description: "展开或切换时返回来源 id，关闭时返回 null。",
    },
    {
      name: "onOpenSource",
      type: "(source: CitedSource) => void",
      defaultValue: "-",
      description: "接管“打开来源”操作。省略时仅为有效的 HTTP 或 HTTPS 地址提供新标签页链接。",
    },
    {
      name: "action",
      type: "{ label: string; onClick: () => void }",
      defaultValue: "-",
      description: "底栏操作的名称与点击回调，例如继续追问。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "-",
      description: "根元素样式，默认占满容器，最大宽度为 460px。",
    },
  ],
  accessibility: [
    "Tab 依次聚焦引用编号、来源标签、展开的预览操作与底栏按钮。聚焦和悬停提供相同的联动高亮。",
    "Enter 或空格键切换预览。聚焦来源标签时可用左右方向键移动，Home 和 End 跳至首尾。",
    "Esc 或关闭按钮收起预览，焦点返回对应的来源标签。收起后预览不参与键盘导航。",
    "编号和标签会读出站点、标题及展开状态。底栏实时播报引用信息和复制结果，系统要求减少动态效果时关闭过渡。",
  ],
};

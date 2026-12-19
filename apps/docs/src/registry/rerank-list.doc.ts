import { RerankListBasic } from "@/demos/rerank-list/basic";
import { RerankListClassic } from "@/demos/rerank-list/classic";
import { RerankListExtensions } from "@/demos/rerank-list/extensions";
import type { ComponentDoc } from "./registry.types";

export const RERANK_LIST_DOC: ComponentDoc = {
  slug: "rerank-list",
  name: "Rerank List",
  category: "ai",
  registryName: "rerank-list",
  createdAt: "2026-12-19",
  dependencies: ["lucide-react", "motion", "clsx", "tailwind-merge"],
  description:
    "对比检索片段的相似度和重排后的相关性。观察每条片段的排名变化，查看哪些内容进入了提示词。",
  usage: `import { RerankList } from "@/components/ui/rerank-list";

export function Demo() {
  return (
    <RerankList
      topK={1}
      model={{ id: "help", name: "帮助中心", subtitle: "交叉编码器" }}
      queries={[
        {
          id: "notes",
          query: "笔记离线编辑后如何同步？",
          chunks: [
            { id: "cache", title: "离线缓存", similarity: 0.91, relevance: 0.43 },
            { id: "merge", title: "合并编辑记录", snippet: "联网后按段落合并修改。", similarity: 0.78, relevance: 0.97 },
          ],
        },
      ]}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "从向量检索到提示词",
      description:
        "三组问题依次播放。灰色条表示相似度，蓝色条表示已计算的相关性。暂停后可切换问题，点击片段查看原文与两次排名。",
      file: "rerank-list/basic.tsx",
      Demo: RerankListBasic,
    },
    {
      slug: "classic",
      name: "Classic · 查看最终排名",
      description:
        "以浅底和圆角标签区分问题与结果。默认展示入选的两条片段，点击播放可回看评分过程。",
      file: "rerank-list/classic.tsx",
      Demo: RerankListClassic,
      directory: false,
    },
    {
      slug: "extensions",
      name: "调整 Top K 并复核入选依据",
      description:
        "使用加减按钮调整进入提示词的片段数量。展开片段查看评分依据，超过十条时可在列表内滚动。",
      file: "rerank-list/extensions.tsx",
      Demo: RerankListExtensions,
      directory: false,
    },
  ],
  api: [
    {
      name: "queries",
      type: "readonly RerankQuery[]",
      defaultValue: "必填",
      description:
        "每个问题包含唯一 id、问题文本 query、候选片段 chunks 及可选的 topK。按传入顺序循环播放。",
    },
    {
      name: "queries[].chunks",
      type: "readonly RerankChunk[]",
      defaultValue: "必填",
      description:
        "片段包含唯一 id、title、相似度 similarity 和相关性 relevance。两项得分均由调用方提供，范围为 0 到 1，分别降序排列，同分时保留输入顺序。",
    },
    {
      name: "snippet / source / reason",
      type: "string / { name: string, logo?: ReactNode } / string",
      defaultValue: "无",
      description: "片段原文、来源和评分依据。来源缺少图标时使用文档图标，展开时显示完整内容。",
    },
    {
      name: "model",
      type: "RerankModel",
      defaultValue: "Reranker",
      description: "模型名称 name、副标题 subtitle 与生成像素标识的 id。",
    },
    {
      name: "topK",
      type: "number",
      defaultValue: "3",
      description: "优先使用问题自身的 topK。取零时没有片段入选，达到片段总数时隐藏分界线。",
    },
    {
      name: "onTopKChange",
      type: "(topK: number, query: RerankQuery) => void",
      defaultValue: "无",
      description: "传入回调后，结果区显示数量调节按钮。通过 topK 或当前问题的 topK 回传新值。",
    },
    {
      name: "autoPlay",
      type: "boolean",
      defaultValue: "true",
      description:
        "自动逐条展示相关性并按新排名移动片段。设为 false 时直接显示结果，可手动播放或切题。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "选择简洁或经典外观，根元素支持 className、ref 和原生属性。",
    },
  ],
  accessibility: [
    "Tab 进入列表，↑ 和 ↓ 按当前排名导航，Home 和 End 跳至首尾。Enter 或空格展开详情，Escape 收起。",
    "悬停或聚焦列表时暂缓播放。展开详情会暂停重排，点击播放继续。启用减少动态效果时直接显示最终结果。",
    "读屏软件可读取片段来源、得分、排名变化和入选状态，重排结束后会播报加入提示词的片段。",
  ],
};

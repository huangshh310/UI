import type { ComponentDoc } from "./registry.types";

export const RESEARCH_SIDEBAR_DOC: ComponentDoc = {
  slug: "research-sidebar",
  name: "Research Sidebar",
  description:
    "研究型知识库侧边导航栏区块：集成品牌栏与 272px/56px 窄轨折叠、带 3×3 闪烁像素标的新建研究简报按钮、资料源与课题主导航、带 L 型连接线的一级展开课题目录树、最近研究历史列表、已连接资料源与模型/深度研究开关底卡及人员栏。",
  category: "blocks",
  registryName: "research-sidebar",
  createdAt: "2026-12-24",
  usage: `import { ResearchSidebar, type ResearchSidebarData } from "@/components/ui/research-sidebar";

export function Example({ data }: { data: ResearchSidebarData }) {
  return (
    <div className="h-[690px]">
      <ResearchSidebar
        data={data}
        defaultCurrent="nb-notes"
        defaultDeepResearch
        onSearch={() => console.log("search")}
      />
    </div>
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean 研究工作台双栏窗口（默认）",
      description:
        "左侧 272px 侧边栏搭配右侧联动文档画布：支持带 L 型连接线的课题树展开折叠、深度研究开关、活跃像素标提示与 56px 窄轨折叠。",
      file: "research-sidebar/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic 边界层次示例",
      description: "以 Classic 显式边框展示提问节点选中态与深度研究关闭态。",
      file: "research-sidebar/classic.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 成功、加载、空态与错误",
      description: "通过 status 切换加载骨架、空导航提示与带重试回调的错误视图。",
      file: "research-sidebar/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 外部文献智库映射与受控折叠",
      description:
        "通过 adapter 将外部智库数据结构映射为 ResearchSidebarData，并由外部按钮受控切换展开与窄轨状态。",
      file: "research-sidebar/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data / adapter",
      type: "ResearchSidebarData | TSource",
      defaultValue: "—",
      description: "结构化研究侧边栏数据源与外部适配函数，支持通过顶层属性单独覆写。",
    },
    {
      name: "primary / onSearch",
      type: "ResearchPrimaryAction / () => void",
      defaultValue: "—",
      description: "顶部深色主按钮（内置 3×3 像素标，busy 时闪烁）与右侧方形搜索触发按钮。",
    },
    {
      name: "notebook",
      type: "ResearchNotebookGroup",
      defaultValue: "—",
      description: "当前打开课题的折叠文件夹行及一级 L 型连接线子树，支持 agent 蓝色像素标项。",
    },
    {
      name: "history",
      type: "ResearchHistoryGroup",
      defaultValue: "—",
      description: "最近研究无图标历史列表与右侧相对时间，折叠态自动隐藏。",
    },
    {
      name: "sources / model / deepResearch",
      type: "ResearchSourcesSummary / ResearchModelOption / boolean",
      defaultValue: "—",
      description: "底部已连接资料源摘要行、模型选择触发器与原生 switch 深度研究开关。",
    },
    {
      name: "collapsed / defaultCollapsed / onCollapsedChange",
      type: "boolean / (collapsed) => void",
      defaultValue: "false",
      description: "受控或非受控 56px 图标窄轨折叠状态。",
    },
  ],
  accessibility: [
    '外层 <aside>、主导航 <nav>、当前课题与最近研究 <section> 均附加 useId() 保持多实例唯一地标名；激活项标注 aria-current="page"。',
    "课题文件夹行使用 aria-expanded 与 aria-controls 关联子树容器，深度研究采用原生 button role='switch' aria-checked。",
    "所有宽度折叠、箭头旋转与像素标闪烁均遵循 prefers-reduced-motion。",
  ],
};

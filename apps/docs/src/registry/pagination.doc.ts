import type { ComponentDoc } from "./registry.types";

export const PAGINATION_DOC: ComponentDoc = {
  slug: "pagination",
  name: "Pagination",
  description:
    "语义化分页导航，页码支持受控与非受控，支持 default / minimal / pills 三种视觉变体、三档尺寸、省略号计算、首尾页快捷跳转与 labels 文案覆盖。",
  category: "navigation",
  registryName: "pagination",
  usage: `import { Pagination } from "@/components/ui/pagination";

// 受控：页码由使用者维护（例如同步到 URL 查询参数）
<Pagination variant="pills" showEdges page={page} totalPages={12} onPageChange={setPage} />

// 非受控：组件内部维护页码，只监听变化
<Pagination defaultPage={1} totalPages={12} onPageChange={(next) => loadPage(next)} />

// 文案覆盖
<Pagination
  totalPages={12}
  aria-label="Results pages"
  labels={{ previous: "Prev", next: "Next", page: (n) => \`Page \${n}\` }}
/>`,
  createdAt: "2026-11-22",
  specimens: [
    {
      slug: "basic",
      name: "省略号分页器",
      description: "等宽数字页码在翻页时不产生横向跳动，边界页自动禁用上一页或下一页。",
      file: "pagination/basic.tsx",
    },
    {
      slug: "variants",
      name: "胶囊实底与极简紧凑分页",
      description: "展示 pills 胶囊高亮配首尾页跳转按钮，以及 minimal 紧凑页码读数模式。",
      file: "pagination/variants.tsx",
      directory: false,
    },
    {
      slug: "wide",
      name: "宽表页脚分页器（含记录统计）",
      description: "搭配 siblingCount={1} 与当前条目区间读数，适合数据表格底栏。",
      file: "pagination/wide.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "totalPages",
      type: "number",
      defaultValue: "必填",
      description: "总页数。",
    },
    {
      name: "page",
      type: "number",
      defaultValue: "—",
      description: "受控的当前页码（1 起）。",
    },
    {
      name: "defaultPage",
      type: "number",
      defaultValue: "1",
      description: "非受控的初始页码。",
    },
    {
      name: "variant",
      type: '"default" | "minimal" | "pills"',
      defaultValue: '"default"',
      description: "外观变体：发丝页码、极简页码读数或胶囊实底。",
    },
    {
      name: "size",
      type: '"sm" | "md" | "lg"',
      defaultValue: '"md"',
      description: "按钮尺寸规格。",
    },
    {
      name: "showEdges",
      type: "boolean",
      defaultValue: "false",
      description: "是否显示跳至第一页与最后一页按钮。",
    },
    {
      name: "siblingCount",
      type: "number",
      defaultValue: "1",
      description: "当前页两侧保留页码数。",
    },
    {
      name: "labels",
      type: "Partial<PaginationLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖导航名称、上一页 / 下一页、首页 / 末页与页码按钮名称 page(n)。",
    },
    {
      name: "aria-label",
      type: "string",
      defaultValue: "labels.navigation",
      description: "导航地标名称；同页多个分页器时应传入唯一名称。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "根节点附加类名，其余原生 nav 属性同样透传。",
    },
    {
      name: "onPageChange",
      type: "(page: number) => void",
      defaultValue: "—",
      description: "页码切换时触发。",
    },
  ],
  accessibility: [
    '每个页码按钮带有清晰 aria-label，当前页自动标记 aria-current="page"。',
    "根节点为 nav 地标，名称可经 aria-label 覆盖；边界页自动禁用上一页或下一页按钮。",
  ],
};

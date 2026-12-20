/**
 * Table 的文档数据。
 */
import type { ComponentDoc } from "./registry.types";

export const TABLE_DOC: ComponentDoc = {
  slug: "table",
  name: "Table",
  description:
    "语义化数据表格基元：组合式 Table / TableHeader / TableBody / TableFooter / TableRow / TableHead / TableCell / TableCaption 八件套，自带可聚焦的横向滚动容器、紧凑/舒适密度与行悬停选中样式。行数据与空 / 加载 / 错误态由使用者在 TableBody 内组合（可用 DataState）；需要排序、分页与内置状态时使用 DataTable。",
  category: "display",
  registryName: "table",
  usage: `import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export function Demo() {
  return (
    <Table>
      <TableCaption>本月发票列表</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>发票号</TableHead>
          <TableHead>金额</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>INV-001</TableCell>
          <TableCell>¥1,200.00</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}`,
  createdAt: "2026-12-09",
  specimens: [
    {
      slug: "basic",
      name: "发票列表与合计行",
      description:
        "caption 补充表格说明、金额列右对齐 tabular-nums，footer 以加重分隔线承载合计行。",
      file: "table/basic.tsx",
    },
    {
      slug: "interactive-rows",
      name: "可交互行与行内输入",
      description:
        '点击行通过 data-state="selected" 切换选中高亮，行内数量输入用 stopPropagation 隔离事件，行点击逻辑完全由使用方控制。',
      file: "table/interactive-rows.tsx",
    },
    {
      slug: "states",
      name: "空、加载与错误态的归属",
      description:
        "Table 不内置数据状态：在 TableBody 内以跨列单元格包裹 DataState 呈现加载骨架、空态与带重试的错误态。",
      file: "table/states.tsx",
      directory: false,
    },
    {
      slug: "dense",
      name: "紧凑密度团队成员表",
      description:
        'density="compact" 收紧行高与字号，状态徽章以内联语义色元素呈现，适合后台高密度列表场景。',
      file: "table/dense.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "density",
      type: '"compact" | "comfortable"',
      defaultValue: '"comfortable"',
      description: "行高与字号密度，通过上下文同步到表头与单元格",
    },
    {
      name: "variant",
      type: '"framed" | "plain"',
      defaultValue: '"framed"',
      description: "framed 带圆角边框容器，plain 仅保留行分隔线",
    },
    {
      name: "interactive",
      type: "boolean",
      defaultValue: "false",
      description: "TableRow 属性：标记可交互行，指针光标与悬停反馈，点击行为由使用方 onClick 决定",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "每个 part 经 cn 合并类名，并透传 ref 与对应原生标签的全部属性",
    },
  ],
  accessibility: [
    "语义完全来自原生 table 标签族：table/rowgroup/row/columnheader/cell 角色无需手工标注，屏幕阅读器自动建立行列关联。",
    "TableCaption 渲染为 caption 元素并位于表格下方，弱色文本说明表格内容。",
    "横向滚动容器 tabIndex=0 并带 focus-visible 焦点环，键盘用户可聚焦后用方向键滚动窄视口溢出内容。",
    "选中行通过 data-state 样式呈现时，使用方应同步维护 aria-selected 以保证状态对辅助技术可见。",
  ],
};

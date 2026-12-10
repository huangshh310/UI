/**
 * Table 的文档数据。
 */
import TableBasicDemo from "@/demos/table/basic";
import TableDenseDemo from "@/demos/table/dense";
import TableInteractiveRowsDemo from "@/demos/table/interactive-rows";
import type { ComponentDoc } from "./registry.types";

export const TABLE_DOC: ComponentDoc = {
  slug: "table",
  name: "Table",
  description:
    "语义化数据表格基元：组合式 Table / TableHeader / TableBody / TableFooter / TableRow / TableHead / TableCell / TableCaption 八件套，自带可聚焦的横向滚动容器、紧凑/舒适密度与行悬停选中样式。",
  category: "display",
  registryName: "table",
  dependencies: ["class-variance-authority"],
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
      Demo: TableBasicDemo,
    },
    {
      slug: "interactive-rows",
      name: "可交互行与行内输入",
      description:
        '点击行通过 data-state="selected" 切换选中高亮，行内数量输入用 stopPropagation 隔离事件，行点击逻辑完全由使用方控制。',
      file: "table/interactive-rows.tsx",
      Demo: TableInteractiveRowsDemo,
    },
    {
      slug: "dense",
      name: "紧凑密度团队成员表",
      description:
        'density="compact" 收紧行高与字号，状态徽章以内联语义色元素呈现，适合后台高密度列表场景。',
      file: "table/dense.tsx",
      Demo: TableDenseDemo,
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
      name: "interactive（TableRow）",
      type: "boolean",
      defaultValue: "false",
      description: "标记可交互行：指针光标与悬停反馈，点击行为由使用方 onClick 决定",
    },
    {
      name: "className 等原生属性",
      type: "ComponentProps<对应标签>",
      defaultValue: "—",
      description: "每个 part 透传 ref 与全部原生 table/thead/tbody/tfoot/tr/th/td/caption 属性",
    },
  ],
  accessibility: [
    "语义完全来自原生 table 标签族：table/rowgroup/row/columnheader/cell 角色无需手工标注，屏幕阅读器自动建立行列关联。",
    "TableCaption 渲染为 caption 元素并位于表格下方，弱色文本说明表格内容。",
    "横向滚动容器 tabIndex=0 并带 focus-visible 焦点环，键盘用户可聚焦后用方向键滚动窄视口溢出内容。",
    "选中行通过 data-state 样式呈现时，使用方应同步维护 aria-selected 以保证状态对辅助技术可见。",
  ],
};

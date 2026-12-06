/** 声明式数据表格内核的跨框架文档。 */
import type { KernelComponentDoc } from "../types";
import { booleanAttribute, kernelExample, numberAttribute, stringAttribute } from "./api";

const DATA_TABLE = `<matt-data-table searchable selectable page-size="2" label="成员表">
  <div data-toolbar><input data-search type="search" placeholder="搜索…" aria-label="搜索表格"></div>
  <div data-table-container>
    <table data-table aria-label="成员表">
      <thead><tr>
        <th data-select-header><input type="checkbox" data-select-all aria-label="选择当前页全部行"></th>
        <th data-column="name" data-align="left" aria-sort="none"><button type="button" data-sort="name">成员</button></th>
        <th data-column="score" data-align="right" aria-sort="none"><button type="button" data-sort="score">评分</button></th>
      </tr></thead>
      <tbody>
        <tr data-row-id="1" aria-selected="false">
          <td data-select-cell><input type="checkbox" data-select-row="1" aria-label="选择 Bart"></td>
          <td data-key="name">Bart</td><td data-key="score" data-align="right">95</td>
        </tr>
        <tr data-row-id="2" aria-selected="false">
          <td data-select-cell><input type="checkbox" data-select-row="2" aria-label="选择 Alice"></td>
          <td data-key="name">Alice</td><td data-key="score" data-align="right">80</td>
        </tr>
        <tr data-row-id="3" aria-selected="false" hidden>
          <td data-select-cell><input type="checkbox" data-select-row="3" aria-label="选择 Carol"></td>
          <td data-key="name">Carol</td><td data-key="score" data-align="right">70</td>
        </tr>
      </tbody>
    </table>
  </div>
  <div data-pagination>
    <button type="button" data-prev disabled>上一页</button>
    <span data-page-status>1 / 2</span>
    <button type="button" data-next>下一页</button>
  </div>
</matt-data-table>`;

export const dataTableDocs = {
  "data-table": {
    markup: DATA_TABLE,
    interaction: {
      eventName: "change",
      readout:
        "(event as CustomEvent<{ page: number; query: string; selected: string[]; sort: string; direction: string }>).detail",
    },
    summary:
      "跨框架声明式数据表格内核，使用 SSR-first toolbar/table/pagination；搜索、排序、选择与分页直接操作原生表格节点。",
    examples: [
      kernelExample(
        "basic",
        "搜索、排序、选择与分页",
        "SSR HTML 已包含真实 table、首屏分页 hidden 状态、aria-sort 与原生 checkbox。",
        DATA_TABLE,
      ),
    ],
    api: [
      stringAttribute("matt-data-table.label", "表格 accessible name", '"数据表格"'),
      numberAttribute("matt-data-table.page", "当前页码", '"1"'),
      numberAttribute("matt-data-table.page-size", "每页行数", '"5"'),
      booleanAttribute("matt-data-table.searchable", "显示搜索输入"),
      booleanAttribute("matt-data-table.selectable", "显示行选择复选框"),
      stringAttribute("matt-data-table.sort", "当前排序列 key"),
      stringAttribute("matt-data-table.direction", '排序方向："ascending" 或 "descending"'),
      stringAttribute("matt-data-table.selected", "逗号分隔的选中行 id"),
    ],
    sourceFiles: [
      "data-table.ts",
      "data-table-data.ts",
      "data-table-migration.ts",
      "data-table-render.ts",
      "data-table-selection.ts",
    ],
    accessibility: [
      "渲染为原生 table，列排序按钮同步 aria-sort。",
      "搜索输入具有 accessible name；行选择使用原生 checkbox。",
      "分页按钮是原生 button，到达边界时设置 disabled。",
    ],
  },
} satisfies Record<string, KernelComponentDoc>;

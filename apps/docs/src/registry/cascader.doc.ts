/**
 * Cascader 的文档数据：示例清单、API 表格、可访问性说明。
 */
import { CascaderAsync } from "@/demos/cascader/async";
import { CascaderBasic } from "@/demos/cascader/basic";
import { CascaderColumns } from "@/demos/cascader/columns";
import { CascaderMulti } from "@/demos/cascader/multi";
import { CascaderTree } from "@/demos/cascader/tree";
import type { ComponentDoc } from "./registry.types";

export const CASCADER_DOC: ComponentDoc = {
  slug: "cascader",
  name: "Cascader",
  description:
    "层级数据的分层选择器：下钻、多列与树三种布局，单选路径回显、多选级联勾选、异步加载与深度搜索。",
  category: "forms",
  registryName: "cascader",
  dependencies: [
    "@base-ui/react",
    "@tanstack/react-virtual",
    "class-variance-authority",
    "lucide-react",
    "clsx",
    "tailwind-merge",
  ],
  usage: `import { Cascader } from "@/components/ui/cascader";

const items = [
  { value: "record-id", label: "记录 ID" },
  {
    value: "person",
    label: "人员",
    children: [
      { value: "person.name", label: "姓名" },
      { value: "person.email", label: "邮箱" },
    ],
  },
];

export function Demo() {
  return <Cascader label="属性" items={items} />;
}`,
  createdAt: "2026-12-08",
  specimens: [
    {
      slug: "cascader-basic",
      name: "基本用法",
      description: "drill 模式单选：点分支下钻、面包屑返回、叶子提交后触发器回显完整路径。",
      file: "cascader/basic.tsx",
      Demo: CascaderBasic,
    },
    {
      slug: "cascader-multi",
      name: "多选与级联勾选",
      description:
        "multiple + cascade：分支行点击勾选整棵子树，半选态与祖先调和自动维护，芯片可逐个移除。",
      file: "cascader/multi.tsx",
      Demo: CascaderMulti,
    },
    {
      slug: "cascader-tree",
      name: "tree 模式",
      description: "分支原地展开的 APG 树：右箭头展开或进入子行，左箭头收起或回到父级。",
      file: "cascader/tree.tsx",
      Demo: CascaderTree,
    },
    {
      slug: "cascader-columns",
      name: "columns 模式",
      description: "Miller columns：打开的层级路径并排成列，回放列点击分支在该深度重建路径。",
      file: "cascader/columns.tsx",
      Demo: CascaderColumns,
    },
    {
      slug: "cascader-async",
      name: "异步层级与分页",
      description: "getChildren 按层取数：hasChildren 声明的分支点击时加载，hasMore 时追加分页行。",
      file: "cascader/async.tsx",
      Demo: CascaderAsync,
    },
  ],
  api: [
    {
      name: "items",
      type: "CascaderNode[]",
      defaultValue: "-",
      description: "层级数据（必填）：value 全树唯一，children 嵌套或 getParent 扁平邻接均可。",
    },
    {
      name: "mode",
      type: '"drill" | "columns" | "tree"',
      defaultValue: '"drill"',
      description: "三种展示模式：面包屑下钻、Miller 多列、原地展开树。",
    },
    {
      name: "multiple / cascade / max",
      type: "boolean / boolean / number",
      defaultValue: "false / false / -",
      description: "多选芯片模式；cascade 开启级联勾选与半选态；max 限制可选总数。",
    },
    {
      name: "selectable",
      type: '"leaf" | "any" | (node) => boolean',
      defaultValue: '"leaf"（cascade 时为 "any"）',
      description: "什么节点可以被提交：只选叶子、任意节点或自定义谓词。",
    },
    {
      name: "searchScope",
      type: '"level" | "deep" | "global"',
      defaultValue: '"level"',
      description: "搜索范围：只过滤当前层、当前层子树深度搜索、全树搜索（命中带路径标注）。",
    },
    {
      name: "getChildren / resolvePath",
      type: "(node, ctx) => Promise<…>",
      defaultValue: "-",
      description: "异步层级取数与未加载选中值的路径解析；支持 AbortSignal 与 cursor 分页。",
    },
    {
      name: "virtualized",
      type: "boolean",
      defaultValue: "false",
      description: "TanStack Virtual 虚拟化长列表，数千行保持流畅。",
    },
    {
      name: "value / defaultValue / onValueChange",
      type: "string | null 或 string[]",
      defaultValue: "-",
      description: "受控与非受控选中值；details 携带节点、完整路径与变更原因。",
    },
    {
      name: "open / inputValue / path",
      type: "受控状态三件套",
      defaultValue: "-",
      description: "面板开合、查询词与下钻路径都可以受控接管。",
    },
    {
      name: "footerActions",
      type: "CascaderActionItem[]",
      defaultValue: "-",
      description: "页脚命令区：真 role=menu，支持一层子菜单浮出，命令不进候选集。",
    },
    {
      name: "inline",
      type: "boolean",
      defaultValue: "false",
      description: "嵌入面板模式：无触发器与弹层，面板常驻文档流。",
    },
    {
      name: "labels",
      type: "CascaderLabels",
      defaultValue: "中文默认",
      description: "全部文案可覆盖翻译：播报、按钮、计数与单位。",
    },
  ],
  accessibility: [
    "焦点永远留在搜索输入框，行高亮走 aria-activedescendant，不做 roving tabindex。",
    "层级切换、搜索命中数、超过 max 的拒绝与级联扫入都通过唯一的 aria-live 播报区宣布。",
    "树模式行携带 aria-expanded / aria-level / aria-setsize / aria-posinset 完整树语义。",
    "层级键是逻辑键：RTL 下左右自动镜像，且只在光标位于查询文本边缘时生效，不抢文本编辑。",
    "回放列的行降级为普通按钮，选中态写进无障碍名，不违反 listbox 语义。",
  ],
};

import TreeAsyncLoadingDemo from "@/demos/tree/async-loading";
import TreeBasicDemo from "@/demos/tree/basic";
import TreeCheckboxesDemo from "@/demos/tree/checkboxes";
import TreeCompactDemo from "@/demos/tree/compact";
import TreePermissionsDemo from "@/demos/tree/permissions";
import TreeWorkspaceClassicDemo from "@/demos/tree/workspace-classic";
import TreeWorkspaceCleanDemo from "@/demos/tree/workspace-clean";
import type { ComponentDoc } from "./registry.types";

export const TREE_DOC: ComponentDoc = {
  slug: "tree",
  name: "Tree",
  description:
    "层级树形视图，支持三态复选级联勾选、受控展开、异步子节点加载与完整 WAI-ARIA 键盘导航。",
  category: "navigation",
  registryName: "tree",
  dependencies: ["@ui-sdk/react@0.1.0-beta.13", "class-variance-authority", "lucide-react"],
  usage: `import { Tree } from "@/components/ui/tree";

<Tree variant="ghost" density="compact" nodes={nodes} defaultExpanded={["packages"]} />`,
  createdAt: "2026-11-22",
  specimens: [
    {
      slug: "basic",
      name: "工作区文件树",
      description: "遵循 ADR-001，支持左右箭头展开折叠、上下箭头移动与单 Tab 停靠点。",
      file: "tree/basic.tsx",
      Demo: TreeBasicDemo,
    },
    {
      slug: "compact",
      name: "侧栏无框紧凑文件树",
      description: '使用 variant="ghost" 与 density="compact" 嵌入侧栏表面，搭配自定义节点图标。',
      file: "tree/compact.tsx",
      Demo: TreeCompactDemo,
      directory: false,
    },
    {
      slug: "permissions",
      name: "默认展开的权限策略树",
      description: "通过 defaultExpanded 预设展开分支，配合权限徽章展示层级策略。",
      file: "tree/permissions.tsx",
      Demo: TreePermissionsDemo,
      directory: false,
    },
    {
      slug: "checkboxes",
      name: "权限树三态勾选",
      description:
        "checkable 开启复选框，勾选分支级联全部子项，部分勾选呈现半选态，底部实时统计已授权限数。",
      file: "tree/checkboxes.tsx",
      Demo: TreeCheckboxesDemo,
    },
    {
      slug: "async-loading",
      name: "异步加载的远端文件浏览",
      description:
        "hasChildren 分支展开时经 loadChildren 模拟 600ms 拉取子节点，加载中箭头变为旋转指示，失败可点击行内提示重试。",
      file: "tree/async-loading.tsx",
      Demo: TreeAsyncLoadingDemo,
    },
    {
      slug: "workspace-clean",
      name: "Clean · 智能体工作区与空目录/元数据",
      description:
        'surface="clean" 风格：展示文件体积与数量 meta、禁用归档节点、空分支占位文案与底部选中路径回显。',
      file: "tree/workspace-clean.tsx",
      Demo: TreeWorkspaceCleanDemo,
    },
    {
      slug: "workspace-classic",
      name: "Classic · 柔和圆角容器与经典行高亮",
      description: 'surface="classic" 风格：16px 圆角表面、柔和选中胶囊底色与细层级参考线。',
      file: "tree/workspace-classic.tsx",
      Demo: TreeWorkspaceClassicDemo,
      directory: false,
    },
  ],
  api: [
    { name: "nodes", type: "TreeNode[]", defaultValue: "必填", description: "递归树节点数组" },
    { name: "value", type: "string | null", defaultValue: "—", description: "受控选中节点 id" },
    {
      name: "variant / surface / density",
      type: '"card" | "ghost" / "default" | "clean" | "classic" / "compact" | "comfortable"',
      defaultValue: '"card" / "default" / "comfortable"',
      description: "容器外观、视觉表面风格与行高密度",
    },
    {
      name: "emptyText",
      type: "string",
      defaultValue: '"空目录"',
      description: "空分支（children 为空数组）展开后展示的占位提示文案",
    },
    {
      name: "showGuides",
      type: "boolean",
      defaultValue: "true",
      description: "是否显示层级缩进参考线",
    },
    {
      name: "defaultExpanded",
      type: "string[]",
      defaultValue: "—",
      description: "默认展开的分支 id",
    },
    {
      name: "expanded / onExpandedChange",
      type: "string[] / (expanded: string[]) => void",
      defaultValue: "—",
      description: "受控展开分支 id 列表与变化回调",
    },
    {
      name: "checkable",
      type: "boolean",
      defaultValue: "false",
      description: "为每项渲染三态复选框，勾选与选中态相互独立，空格键切换焦点项",
    },
    {
      name: "checked / defaultChecked / onCheckedChange",
      type: "string[] / string[] / (checked: string[]) => void",
      defaultValue: "—",
      description: "受控勾选、初始勾选与变化回调，语义由 checkStrategy 决定",
    },
    {
      name: "checkStrategy",
      type: '"leaf" | "trunk" | "branch" | "independent"',
      defaultValue: '"leaf"',
      description: '勾选级联与回报策略，"independent" 各项独立不级联',
    },
    {
      name: "loadChildren",
      type: "(nodeId: string) => Promise<TreeNode[]>",
      defaultValue: "—",
      description: "展开 hasChildren 分支时异步加载子节点，结果内部缓存；失败行内提示可点击重试",
    },
  ],
  accessibility: [
    '完整遵循 WAI-ARIA Tree View 规范：role="tree"/"treeitem"、单一 roving tabIndex 与全键盘导航。',
    "勾选态通过 aria-checked（true/false/mixed）传达给屏幕阅读器，半选态不依赖纯视觉呈现；复选框本身 aria-hidden，避免重复播报。",
    "异步加载中分支设置 aria-busy，展开、折叠、加载中与加载失败均有 live region 播报。",
    "加载失败的行内提示在视觉之外保留键盘可达路径：聚焦失败分支按回车或右箭头即可重新加载。",
  ],
};

import SortableBasicDemo from "@/demos/sortable/basic";
import SortableDividedDemo from "@/demos/sortable/divided";
import SortableGridDemo from "@/demos/sortable/grid";
import SortableNestedDemo from "@/demos/sortable/nested";
import SortablePersistedDemo from "@/demos/sortable/persisted";
import SortableRoadmapDemo from "@/demos/sortable/roadmap";
import type { ComponentDoc } from "./registry.types";

export const SORTABLE_DOC: ComponentDoc = {
  slug: "sortable",
  name: "Sortable",
  description:
    "拖拽与键盘双通道可重排列表，支持物理弹簧动画、网格平铺布局、嵌套分组排序与持久化失败回滚。",
  category: "navigation",
  registryName: "sortable",
  dependencies: [
    "@ui-sdk/core@0.1.0-beta.13",
    "@ui-sdk/react@0.1.0-beta.13",
    "lucide-react",
    "motion",
  ],
  usage: `import { Sortable } from "@/components/ui/sortable";

<Sortable variant="divided" showIndex items={tasks} onValueChange={setOrder} />`,
  createdAt: "2026-11-22",
  specimens: [
    {
      slug: "basic",
      name: "拖拽与键盘排序",
      description: "支持鼠标/触摸拖拽，以及空格拿起、方向键换位、空格放下、Esc 取消的纯键盘排序。",
      file: "sortable/basic.tsx",
      Demo: SortableBasicDemo,
    },
    {
      slug: "divided",
      name: "发丝分隔紧凑队列与实时序号",
      description:
        '使用 variant="divided"、density="compact" 与 showIndex 呈现高密度分隔线优先级队列。',
      file: "sortable/divided.tsx",
      Demo: SortableDividedDemo,
      directory: false,
    },
    {
      slug: "roadmap",
      name: "需求排期优先级重排",
      description: "支持拖拽与纯键盘 Space + 方向键重排产品迭代优先级列表。",
      file: "sortable/roadmap.tsx",
      Demo: SortableRoadmapDemo,
      directory: false,
    },
    {
      slug: "grid",
      name: "媒体资产网格排序",
      description:
        'layout="grid" 多列平铺：拖拽按二维最近邻落点插入，键盘 ArrowUp/Down 按列数跨行换位。',
      file: "sortable/grid.tsx",
      Demo: SortableGridDemo,
    },
    {
      slug: "nested",
      name: "泳道嵌套分组排序",
      description:
        "外层实例排泳道、内层实例排组内卡片；跨组移动用行内「移动到下一组」动作按钮代替跨容器拖拽。",
      file: "sortable/nested.tsx",
      Demo: SortableNestedDemo,
    },
    {
      slug: "persisted",
      name: "持久化失败自动回滚",
      description: "受控模式下模拟 30% 保存失败率：服务端拒绝时回滚到旧顺序并展示错误提示行。",
      file: "sortable/persisted.tsx",
      Demo: SortablePersistedDemo,
      directory: false,
    },
  ],
  api: [
    {
      name: "items",
      type: "SortableItem[]",
      defaultValue: "必填",
      description: "排序条目内容，支持 subtitle、icon 与 badge",
    },
    { name: "value", type: "string[]", defaultValue: "—", description: "受控条目 id 顺序" },
    {
      name: "variant / density",
      type: '"cards" | "divided" / "compact" | "comfortable"',
      defaultValue: '"cards" / "comfortable"',
      description: "列表容器外观与条目密度",
    },
    {
      name: "showIndex",
      type: "boolean",
      defaultValue: "false",
      description: "是否在条目左侧显示实时更新的等宽序号",
    },
    {
      name: "onValueChange",
      type: "(ids: string[]) => void",
      defaultValue: "—",
      description: "顺序提交回调",
    },
  ],
  accessibility: [
    "完整覆盖键鼠双通道排序，提供隐藏操作说明（aria-describedby）与 aria-live 顺序播报。",
    "网格布局下方向键换位遵循阅读顺序：左右键相邻换位，上下键按列数跨行换位，与指针二维落点语义一致。",
    "嵌套分组场景不依赖跨容器拖拽：跨组移动通过行内带 aria-label 的动作按钮完成，屏幕阅读器可明确感知目标组。",
  ],
};

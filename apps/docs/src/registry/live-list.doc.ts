/**
 * LiveList 的文档数据。
 */
import type { ComponentDoc } from "./registry.types";

export const LIVE_LIST_DOC: ComponentDoc = {
  slug: "live-list",
  name: "Live List",
  description:
    "多人实时协作分组清单：新条目携成员色高亮落入对应分组，勾选条目先原地划线沉降再归入已完成区；阅读期间自动冻结视图并在顶部以「N 条新动态」浮标暂存远端更新，底部支持 # 分组补全录入。",
  category: "forms",
  registryName: "live-list",
  createdAt: "2026-12-21",
  usage: `import { LiveList, type LiveGroup, type LiveItem, type LivePerson } from "@/components/ui/live-list";

const people: LivePerson[] = [
  { id: "me", name: "我", initials: "我", hue: 250 },
  { id: "lin", name: "林默", initials: "LM", hue: 150 },
];

const groups: LiveGroup[] = [
  { id: "design", label: "设计", hue: 300 },
  { id: "build", label: "研发", hue: 240 },
];

const defaultItems: LiveItem[] = [
  { id: "1", title: "终审定价页暗色对比度", group: "design", by: "lin" },
];

export function Demo() {
  return (
    <LiveList
      title="周五上线清单"
      people={people}
      groups={groups}
      defaultItems={defaultItems}
      me="me"
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "实时协作流、勾选沉降与 #分组补全",
      description:
        "自动演练队友新增与勾选归档节奏，可点击重播观察滚动数字与饼图进度；悬停卡片或聚焦输入框时进入阅读冻结，新动态汇聚到顶部浮标；输入 # 后按 Tab 补全分组。",
      file: "live-list/basic.tsx",
    },
    {
      slug: "controlled",
      name: "受控状态与外部计数联动",
      description:
        "通过 items 与 onItemsChange 将清单状态交由外部容器管理，同步展示外部计数并支持模拟远端实时推送。",
      file: "live-list/controlled.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "title / people / groups / me",
      type: "string / LivePerson[] / LiveGroup[] / string",
      defaultValue: '"" / [] / [] / ""',
      description: "清单标题、协作成员、分组定义与当前操作者 ID；也可通过聚合属性 data 一次注入。",
    },
    {
      name: "data",
      type: "LiveListData",
      defaultValue: "—",
      description:
        "聚合数据对象（含 title、people、groups、items、me），与平铺属性二选一或组合覆盖。",
    },
    {
      name: "items / defaultItems",
      type: "LiveItem[]",
      defaultValue: "— / []",
      description: "受控或非受控条目数组，支持 done 与 at 时间戳字段。",
    },
    {
      name: "height",
      type: "number",
      defaultValue: "340",
      description: "清单滚动区域高度（像素）。",
    },
    {
      name: "settleMs / freshMs / idleHoldMs",
      type: "number / number / number",
      defaultValue: "700 / 2200 / 4000",
      description: "分别控制勾选沉降延迟、新条目到达高亮时长与触摸阅读冻结自动释放时长（毫秒）。",
    },
    {
      name: "defaultDoneCollapsed",
      type: "boolean",
      defaultValue: "true",
      description: "已完成分组默认是否折叠。",
    },
    {
      name: "onItemsChange / onToggleItem / onAddItem",
      type: "回调函数",
      defaultValue: "—",
      description: "条目集合变更、单条勾选切换与新建条目提交事件。",
    },
    {
      name: "disabled / readOnly / loading / error / labels",
      type: "boolean / boolean / boolean / ReactNode / Partial<LiveListLabels>",
      defaultValue: "false / false / false / — / 中文默认文案",
      description: "支持禁用态、只读态、骨架加载态、错误告警条及全部文案与无障碍标签覆盖。",
    },
  ],
  accessibility: [
    "条目勾选采用原生 input[type=checkbox] 与精确语义标签，支持键盘 Tab 导航与 Space 切换，焦点环满足对比度要求。",
    "分组折叠按钮声明 aria-expanded 与 aria-controls，折叠面板设置 aria-hidden 与 inert 避免隐藏内容被键盘误聚焦。",
    '包裹在 MotionConfig reducedMotion="user" 中，减弱动效偏好开启时关闭数字滚动、展开折叠与高亮过渡动画。',
  ],
};

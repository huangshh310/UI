import type { ComponentDoc } from "./registry.types";

export const FOLDER_TAB_CARD_DOC: ComponentDoc = {
  slug: "folder-tab-card",
  name: "Folder Tab Card",
  description:
    "立体多层文件夹标签切换卡片，结合几何咬合页签、共享弹簧过渡、细分隔标签徽标与底部等宽指标区。",
  category: "motion",
  registryName: "folder-tab-card",
  usage: `import { FolderTabCard, type FolderTabItem } from "@/components/ui/folder-tab-card";

export function ReleaseTabs({ tabs }: { tabs: FolderTabItem[] }) {
  const [activeTab, setActiveTab] = useState(tabs[0]?.id);
  return (
    <FolderTabCard
      variant="elevated"
      tabs={tabs}
      activeTab={activeTab}
      onActiveTabChange={setActiveTab}
      labels={{ tabList: "版本分组" }}
    />
  );
}`,
  createdAt: "2026-11-22",
  specimens: [
    {
      slug: "basic",
      name: "带图标与徽标的文件夹标签卡",
      description: "点击顶部文件夹页签或按左右方向键，丝滑切换内容与等宽统计数字。",
      file: "folder-tab-card/basic.tsx",
    },
    {
      slug: "releases",
      name: "钴蓝微染版本亮点标签卡",
      description: '使用 variant="tinted" 与图标徽标呈现模块更新摘要。',
      file: "folder-tab-card/releases.tsx",
      directory: false,
    },
    {
      slug: "variants",
      name: "三种文件夹材质切换对比",
      description: "交互预览 default / elevated / tinted 三套外框层级与激活页签材质。",
      file: "folder-tab-card/variants.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "tabs",
      type: "FolderTabItem[]",
      defaultValue: "必填",
      description: "标签页配置，支持 label / icon / badge / metric / caption / content。",
    },
    {
      name: "variant",
      type: '"default" | "elevated" | "tinted"',
      defaultValue: '"default"',
      description: "文件夹外框层级与指示条材质变体。",
    },
    {
      name: "activeTab",
      type: "string",
      defaultValue: "—",
      description: "受控模式的当前选中标签 id。",
    },
    {
      name: "defaultActiveTab",
      type: "string",
      defaultValue: "第一项",
      description: "非受控模式的默认选中标签 id。",
    },
    {
      name: "labels",
      type: "Partial<FolderTabCardLabels>",
      defaultValue: '{ tabList: "文件夹标签" }',
      description: "覆盖内部文案：tabList 为标签列表的无障碍名称。",
    },
    {
      name: "onActiveTabChange",
      type: "(tabId: string) => void",
      defaultValue: "—",
      description: "切换标签时触发，参数为新激活项 id。",
    },
  ],
  accessibility: [
    '完整遵循 WAI-ARIA Tabs 语义：role="tablist" / role="tab" / role="tabpanel"、aria-selected、aria-controls 与 aria-labelledby；标签列表名称可经 labels.tabList 覆盖。',
    "支持键盘左右方向键、Home 与 End 在页签间快速跳转并同步管理焦点。",
  ],
};

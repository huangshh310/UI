import AccordionBasicDemo from "@/demos/accordion/basic";
import AccordionControlledDemo from "@/demos/accordion/controlled";
import AccordionDisabledDemo from "@/demos/accordion/disabled";
import AccordionDividedDemo from "@/demos/accordion/divided";
import AccordionInFrameDemo from "@/demos/accordion/in-frame";
import AccordionMultipleDemo from "@/demos/accordion/multiple";
import AccordionNestedDemo from "@/demos/accordion/nested";
import AccordionSeparatedDemo from "@/demos/accordion/separated";
import AccordionSetupStepsDemo from "@/demos/accordion/setup-steps";
import type { ComponentDoc } from "./registry.types";

export const ACCORDION_DOC: ComponentDoc = {
  slug: "accordion",
  name: "Accordion",
  description:
    "精密无障碍折叠面板，支持 default / card / separated 变体、chevron / plus 指示器与单开/多开。",
  category: "navigation",
  registryName: "accordion",
  dependencies: ["@base-ui/react", "class-variance-authority", "lucide-react"],
  usage: `import { Accordion } from "@/components/ui/accordion";

<Accordion variant="separated" indicator="plus" items={[{ value: "1", title: "标题", content: "正文" }]} />`,
  createdAt: "2026-11-22",
  specimens: [
    {
      slug: "basic",
      name: "盒装折叠面板",
      description: "支持平滑高度展开过渡与副标题摘要。",
      file: "accordion/basic.tsx",
      Demo: AccordionBasicDemo,
    },
    {
      slug: "separated",
      name: "独立分卡与加减指示器",
      description:
        '使用 variant="separated" 与 indicator="plus" 搭配图标和徽章，呈现独立发丝卡片质感。',
      file: "accordion/separated.tsx",
      Demo: AccordionSeparatedDemo,
      directory: false,
    },
    {
      slug: "multiple",
      name: "多开模式发布检查清单",
      description: "开启 multiple 与盒装变体，支持同时展开多个检查项。",
      file: "accordion/multiple.tsx",
      Demo: AccordionMultipleDemo,
      directory: false,
    },
    {
      slug: "divided",
      name: "极简发丝分隔",
      description: '使用默认 variant="default" 呈现干净的上下发丝分隔，适合高密度 FAQ。',
      file: "accordion/divided.tsx",
      Demo: AccordionDividedDemo,
      directory: false,
    },
    {
      slug: "disabled",
      name: "禁用与锁定条目",
      description: "通过 disabled 属性锁定暂不可用的条目，搭配图标与状态徽章传达权限边界。",
      file: "accordion/disabled.tsx",
      Demo: AccordionDisabledDemo,
      directory: false,
    },
    {
      slug: "in-frame",
      name: "嵌套于 Frame 容器",
      description: "将 Accordion 嵌入 Frame 同心圆角容器，搭配页头说明与页脚操作按钮。",
      file: "accordion/in-frame.tsx",
      Demo: AccordionInFrameDemo,
      directory: false,
    },
    {
      slug: "nested",
      name: "多级嵌套折叠",
      description: "在父级盒装面板内嵌套子级 Accordion，清晰表达两级目录或分层配置。",
      file: "accordion/nested.tsx",
      Demo: AccordionNestedDemo,
      directory: false,
    },
    {
      slug: "controlled",
      name: "受控展开与全部展开 / 收起",
      description: "结合 value 与 onValueChange 编程控制展开集合，支持一键全展或全收。",
      file: "accordion/controlled.tsx",
      Demo: AccordionControlledDemo,
      directory: false,
    },
    {
      slug: "setup-steps",
      name: "交互式配置向导",
      description: "组合 Input、Switch 与 Button 构建分步引导，完成后自动推进并展开下一步。",
      file: "accordion/setup-steps.tsx",
      Demo: AccordionSetupStepsDemo,
      directory: false,
    },
  ],
  api: [
    {
      name: "items",
      type: "AccordionItem[]",
      defaultValue: "必填",
      description: "折叠条目数组，支持 subtitle、icon、badge 与 disabled",
    },
    { name: "multiple", type: "boolean", defaultValue: "false", description: "允许同时展开多项" },
    {
      name: "variant",
      type: '"default" | "card" | "separated" | "divided" | "boxed"',
      defaultValue: '"default"',
      description: "视觉样式（divided / boxed 为兼容别名）",
    },
    {
      name: "indicator",
      type: '"chevron" | "plus"',
      defaultValue: '"chevron"',
      description: "右侧展开指示图标形态",
    },
  ],
  accessibility: [
    "内置 aria-expanded 与 aria-controls 绑定，上下方向键可在触发项之间快速移动焦点。",
  ],
};

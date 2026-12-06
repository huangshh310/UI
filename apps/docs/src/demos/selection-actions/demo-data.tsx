import type { SelectionActionItem, SelectionActionOption } from "@matt-ui/ui";
import {
  Bold,
  BookOpen,
  Code,
  Italic,
  Languages,
  ListChecks,
  Minimize2,
  SlidersHorizontal,
  SpellCheck,
  Wand2,
} from "lucide-react";

export const ORIGINAL_TEXT = "请于周六早间优先备料，确保午后高峰前口感达到最佳凝实度。";

export interface SuggestionResult {
  title: string;
  content: string;
  replaceable: boolean;
}

export const PRIMARY_ACTIONS: SelectionActionItem[] = [
  {
    id: "improve",
    label: "润色",
    icon: <Wand2 aria-hidden="true" className="size-3.5 opacity-75" />,
  },
  {
    id: "tone",
    label: "语气",
    icon: <SlidersHorizontal aria-hidden="true" className="size-3.5 opacity-75" />,
    children: [
      { id: "tone:pro", label: "专业正式", description: "适合公告与跨部门同步" },
      { id: "tone:friendly", label: "友好自然", description: "更温和的团队协作口吻" },
      { id: "tone:concise", label: "简明直接", description: "保留核心行动点" },
    ],
  },
  {
    id: "translate",
    label: "翻译",
    icon: <Languages aria-hidden="true" className="size-3.5 opacity-75" />,
    children: [
      { id: "translate:en", label: "译为英文", shortcut: "EN" },
      { id: "translate:ja", label: "译为日文", shortcut: "JA" },
    ],
  },
];

export const MORE_ACTIONS: SelectionActionOption[] = [
  { id: "explain", label: "解释含义", icon: <BookOpen aria-hidden="true" className="size-3.5" /> },
  { id: "shorten", label: "精简字数", icon: <Minimize2 aria-hidden="true" className="size-3.5" /> },
  {
    id: "proofread",
    label: "校对语病",
    icon: <SpellCheck aria-hidden="true" className="size-3.5" />,
  },
  {
    id: "checklist",
    label: "转为待办项",
    icon: <ListChecks aria-hidden="true" className="size-3.5" />,
  },
];

export const buildFormatActions = (formats: {
  bold: boolean;
  italic: boolean;
  code: boolean;
}): SelectionActionItem[] => [
  {
    id: "bold",
    label: "加粗",
    icon: <Bold aria-hidden="true" className="size-3.5" />,
    iconOnly: true,
    active: formats.bold,
  },
  {
    id: "italic",
    label: "斜体",
    icon: <Italic aria-hidden="true" className="size-3.5" />,
    iconOnly: true,
    active: formats.italic,
  },
  {
    id: "code",
    label: "行内代码",
    icon: <Code aria-hidden="true" className="size-3.5" />,
    iconOnly: true,
    active: formats.code,
  },
];

const PRESET_RESULTS: Record<string, SuggestionResult> = {
  improve: {
    title: "润色建议",
    content: "建议周六清晨优先备料，为午后客流高峰预留充分的低温熟成时间，保证最佳口感。",
    replaceable: true,
  },
  "tone:pro": {
    title: "调整为「专业正式」",
    content: "请于周六早班时段优先完成备料作业，以确保午后高峰期产品达到标准凝实度。",
    replaceable: true,
  },
  "tone:friendly": {
    title: "调整为「友好自然」",
    content: "周六一早麻烦优先把这批料备好哦，这样下午高峰来之前口感就能稳稳达到最佳状态。",
    replaceable: true,
  },
  "tone:concise": {
    title: "调整为「简明直接」",
    content: "周六早间优先备料，保证午后高峰前完成熟成。",
    replaceable: true,
  },
  "translate:en": {
    title: "英文译文",
    content:
      "Please prioritize prep early Saturday morning to ensure optimal firmness ahead of the afternoon rush.",
    replaceable: true,
  },
  "translate:ja": {
    title: "日文译文",
    content: "午後のピーク前に最適な食感へ仕上がるよう、土曜の早朝に優先して仕込みをお願いします。",
    replaceable: true,
  },
  explain: {
    title: "选区释义",
    content: "提前备料可为低温熟成留出充足时间，避免午后高峰客流集中时出现质地偏软或出品波动。",
    replaceable: false,
  },
  shorten: {
    title: "精简建议",
    content: "周六早间优先备料，确保午后高峰前口感达标。",
    replaceable: true,
  },
  proofread: {
    title: "校对检查",
    content: "语句通顺无错别字；可将「达到最佳凝实度」微调为「达到理想凝实口感」，表达更自然。",
    replaceable: false,
  },
  checklist: {
    title: "已转为待办项",
    content: "[ ] 周六 08:00 前优先完成开心果基底备料，确保午后高峰前充分熟成。",
    replaceable: true,
  },
};

export const buildSuggestionResult = (key: string, custom?: string): SuggestionResult => {
  if (custom) {
    return {
      title: `按「${custom}」改写`,
      content: "周六开市前优先完成开心果基底备料，预留充分低温熟成窗口以稳定午后高峰出品。",
      replaceable: true,
    };
  }
  return PRESET_RESULTS[key] ?? PRESET_RESULTS.improve!;
};

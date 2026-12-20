import type {
  PromptAttachment,
  PromptContextRef,
  PromptModelOption,
  PromptSlashCommand,
} from "@matt-ui/ui";

export const DEMO_MODELS: PromptModelOption[] = [
  { id: "flash", label: "Flash" },
  { id: "pro", label: "Pro" },
];

export const DEMO_SUGGESTIONS = ["帮我设计一套暗色 Token", "检查无障碍对比度"];

export const DEMO_TOP_SUGGESTIONS = ["总结本周 PR 变更", "为 Calendar 补齐边界单测"];

export const DEMO_SLASH_COMMANDS: PromptSlashCommand[] = [
  { id: "review", command: "review", description: "审查组件无障碍与对比度", template: "/review " },
  { id: "plan", command: "plan", description: "拆解分阶段重构蓝图", template: "/plan " },
];

export const INITIAL_ATTACHMENTS: PromptAttachment[] = [
  { id: "tok", name: "tokens.css", size: "4.2 KB", kind: "code" },
];

export const INITIAL_CONTEXT: PromptContextRef[] = [{ id: "adr", label: "ADR-001" }];

/**
 * 66 套整页应用屏幕模板文档聚合清单。
 */
import type { ComponentDoc } from "./registry.types";
import { SCREEN_AGENT_A_DOCS } from "./screens-agent-a-docs";
import { SCREEN_AGENT_B_DOCS } from "./screens-agent-b-docs";
import { SCREEN_CHAT_DOCS } from "./screens-chat-docs";
import { SCREEN_ONBOARDING_AND_ANALYTICS_DOCS } from "./screens-onboarding-docs";
import { SCREEN_SETTINGS_DOCS } from "./screens-settings-docs";
import { SCREEN_SHELL_DOCS } from "./screens-shell-docs";
import { SCREEN_WORKSPACE_DOCS } from "./screens-workspace-docs";

export const SCREEN_TEMPLATE_DOCS: ComponentDoc[] = [
  ...SCREEN_SHELL_DOCS,
  ...SCREEN_CHAT_DOCS,
  ...SCREEN_WORKSPACE_DOCS,
  ...SCREEN_SETTINGS_DOCS,
  ...SCREEN_ONBOARDING_AND_ANALYTICS_DOCS,
  ...SCREEN_AGENT_A_DOCS,
  ...SCREEN_AGENT_B_DOCS,
];

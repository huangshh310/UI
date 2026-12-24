/**
 * 核心组合区块与基础页面骨架文档聚合清单。
 */
import { ACTIVITY_FEED_BLOCK_DOC } from "./activity-feed-block.doc";
import { AI_AGENT_COCKPIT_BLOCK_DOC } from "./ai-agent-cockpit-block.doc";
import { AI_WORKSPACE_BLOCK_DOC } from "./ai-workspace-block.doc";
import { AUTH_BLOCK_DOC } from "./auth-block.doc";
import { BILLING_USAGE_BLOCK_DOC } from "./billing-usage-block.doc";
import { CLIENT_CONTEXT_DOC } from "./client-context.doc";
import { DASHBOARD_SHELL_BLOCK_DOC } from "./dashboard-shell-block.doc";
import { FILE_MANAGER_BLOCK_DOC } from "./file-manager-block.doc";
import { HERO_BENTO_BLOCK_DOC } from "./hero-bento-block.doc";
import { INVOICE_CREDIT_DOC } from "./invoice-credit.doc";
import { LOGO_MARQUEE_DOC } from "./logo-marquee.doc";
import { METRICS_DASHBOARD_DOC } from "./metrics-dashboard.doc";
import { ONBOARDING_WIZARD_BLOCK_DOC } from "./onboarding-wizard-block.doc";
import { PRICING_BLOCK_DOC } from "./pricing-block.doc";
import { PRICING_PLANS_DOC } from "./pricing-plans.doc";
import { TASK_BOARD_DOC } from "./task-board.doc";
import { TESTIMONIAL_WALL_DOC } from "./testimonial-wall.doc";
import type { ComponentDoc } from "./registry.types";
import { SETTINGS_BLOCK_DOC } from "./settings-block.doc";
import { STATS_OVERVIEW_BLOCK_DOC } from "./stats-overview-block.doc";
import { TEAM_MEMBERS_BLOCK_DOC } from "./team-members-block.doc";

export const CORE_BLOCK_DOCS: ComponentDoc[] = [
  TESTIMONIAL_WALL_DOC,
  TASK_BOARD_DOC,
  PRICING_PLANS_DOC,
  METRICS_DASHBOARD_DOC,
  LOGO_MARQUEE_DOC,
  INVOICE_CREDIT_DOC,
  CLIENT_CONTEXT_DOC,
  AUTH_BLOCK_DOC,
  PRICING_BLOCK_DOC,
  DASHBOARD_SHELL_BLOCK_DOC,
  SETTINGS_BLOCK_DOC,
  FILE_MANAGER_BLOCK_DOC,
  HERO_BENTO_BLOCK_DOC,
  STATS_OVERVIEW_BLOCK_DOC,
  TEAM_MEMBERS_BLOCK_DOC,
  BILLING_USAGE_BLOCK_DOC,
  ACTIVITY_FEED_BLOCK_DOC,
  AI_WORKSPACE_BLOCK_DOC,
  AI_AGENT_COCKPIT_BLOCK_DOC,
  ONBOARDING_WIZARD_BLOCK_DOC,
];

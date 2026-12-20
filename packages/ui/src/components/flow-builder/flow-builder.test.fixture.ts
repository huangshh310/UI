/**
 * FlowBuilder 行为规约的共享夹具与查询助手（仅测试使用，不经公开入口导出）。
 */
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";
import type { FlowStep, FlowTemplate } from "../../index.js";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

export const FLOW_STEPS: FlowStep[] = [
  {
    id: "signup",
    kind: "trigger",
    title: "New signup",
    detail: "Signup form",
    icon: "form",
    note: "Someone signs up on the website",
  },
  {
    id: "research",
    kind: "agent",
    title: "Research the company",
    detail: "Claude · web search",
    note: "Reads their site, finds size and industry",
  },
  {
    id: "size",
    kind: "branch",
    title: "Company size",
    detail: "employees > 200",
    paths: [
      {
        id: "enterprise",
        label: "Enterprise",
        steps: [
          {
            id: "ping",
            kind: "action",
            title: "Tell sales",
            detail: "Slack · #new-accounts",
            icon: "slack",
          },
          {
            id: "deal",
            kind: "action",
            title: "Create deal",
            detail: "CRM · Inbound pipeline",
            icon: "database",
          },
        ],
      },
      {
        id: "self",
        label: "Self-serve",
        steps: [
          {
            id: "welcome",
            kind: "action",
            title: "Send welcome email",
            detail: "Gmail · from Flo",
            icon: "mail",
          },
        ],
      },
    ],
  },
];

export const FLOW_TEMPLATES: FlowTemplate[] = [
  { kind: "agent", title: "Ask an agent", detail: "Reads, sorts, writes" },
  { kind: "action", title: "Send email", detail: "Gmail", icon: "mail" },
  { kind: "action", title: "Post message", detail: "Slack", icon: "slack" },
  { kind: "action", title: "Update record", detail: "Database", icon: "database" },
  { kind: "action", title: "HTTP request", detail: "Any API", icon: "http" },
  { kind: "branch", title: "If / else", detail: "Split into two paths", icon: "branch" },
  { kind: "wait", title: "Wait", detail: "1 hour", icon: "wait" },
];

export const FLOW_TRIGGERS: FlowTemplate[] = [
  { kind: "trigger", title: "Webhook", detail: "When a request comes in", icon: "webhook" },
  { kind: "trigger", title: "Schedule", detail: "Every day at 9:00", icon: "schedule" },
  {
    kind: "trigger",
    title: "Form submitted",
    detail: "When someone fills in a form",
    icon: "form",
  },
];

export const stepIds = (container: HTMLElement) =>
  Array.from(container.querySelectorAll<HTMLElement>("[data-slot='flow-builder-step']")).map(
    (el) => el.dataset.step,
  );
export const cardOf = (container: HTMLElement, id: string) =>
  container.querySelector<HTMLButtonElement>(
    `[data-step="${id}"] [data-slot="flow-builder-card"]`,
  )!;
export const liveText = (container: HTMLElement) =>
  container.querySelector("output")?.textContent ?? "";

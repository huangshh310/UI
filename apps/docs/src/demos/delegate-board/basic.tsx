"use client";
import { DelegateBoard, type DelegateAgent, type DelegateTask } from "@matt-ui/motion";
import Claude from "@lobehub/icons/es/Claude";
import OpenAI from "@lobehub/icons/es/OpenAI";
import Gemini from "@lobehub/icons/es/Gemini";
import Github from "@lobehub/icons/es/Github";
import Notion from "@lobehub/icons/es/Notion";
import Figma from "@lobehub/icons/es/Figma";
import { HubSpotLogo, SlackLogo, StripeLogo } from "@/demos/agent-mailroom/logos";
const agents: DelegateAgent[] = [
  {
    id: "research",
    name: "Researcher",
    avatar: <Claude.Color size={18} />,
    model: "Opus 5.5",
    current: 6,
    rate: 0.08,
  },
  {
    id: "writer",
    name: "Writer",
    avatar: <Claude.Color size={18} />,
    model: "Sonnet 5.5",
    rate: 0.03,
  },
  {
    id: "code",
    name: "Coder",
    avatar: <OpenAI size={18} />,
    model: "GPT-6 Sol",
    current: 12,
    rate: 0.06,
  },
  {
    id: "ops",
    name: "Ops",
    avatar: <Gemini.Color size={18} />,
    model: "Gemini 3.8 Flash",
    rate: 0.01,
  },
];
const tasks: DelegateTask[] = [
  {
    id: "release",
    title: "Write release notes",
    estimate: 12,
    tools: [<Notion key="docs" size={13} />, <Github key="git" size={13} />],
  },
  {
    id: "fix",
    title: "Fix flaky checkout test",
    estimate: 20,
    tools: [<Github key="run" size={13} />],
  },
  {
    id: "calls",
    title: "Summarize churn calls",
    estimate: 15,
    tools: [<SlackLogo key="call" />, <Notion key="docs" size={13} />],
  },
  {
    id: "pricing",
    title: "Update pricing page",
    estimate: 10,
    tools: [<Figma.Color key="design" size={13} />],
  },
  {
    id: "crm",
    title: "Clean up CRM duplicates",
    estimate: 18,
    tools: [<HubSpotLogo key="crm" />],
  },
  { id: "scan", title: "Competitor scan", estimate: 10, agentId: "research" },
  { id: "auth", title: "Refactor auth", estimate: 15, agentId: "code" },
  {
    id: "sdk",
    title: "Upgrade Stripe SDK",
    tools: [<StripeLogo key="stripe" />, <Github key="git" size={13} />],
    estimate: 10,
    agentId: "code",
  },
];
export function DelegateBoardBasic() {
  return <DelegateBoard agents={agents} tasks={tasks} />;
}

import type { IntegrationPickerData } from "@matt-ui/motion";

export interface IntegrationHubResponse {
  workspace: string;
  entries: {
    slug: string;
    title: string;
    host: string;
    group: string;
    summary: string;
    bullets: string[];
    active: boolean;
    tone: "brand" | "light" | "ink";
    accent?: string;
  }[];
}

export const INTEGRATION_HUB_RESPONSE: IntegrationHubResponse = {
  workspace: "Nova Cloud",
  entries: [
    {
      slug: "issues",
      title: "Issue Tracker",
      host: "issues.nova.example",
      group: "Planning",
      summary: "Turn workspace conversations into tracked tickets with bidirectional status sync.",
      bullets: [
        "Create tickets from any thread",
        "Bidirectional priority and status updates",
        "Link customer requests to milestones",
      ],
      active: true,
      tone: "brand",
      accent: "#5E6AD2",
    },
    {
      slug: "docs",
      title: "Team Wiki",
      host: "wiki.nova.example",
      group: "Knowledge",
      summary: "Search engineering specs, playbooks, and meeting notes without switching context.",
      bullets: [
        "Full-text search across workspace pages",
        "Archive summaries into structured docs",
        "Notify owners on referenced updates",
      ],
      active: true,
      tone: "light",
    },
    {
      slug: "deploy",
      title: "Edge Deploy",
      host: "edge.nova.example",
      group: "Developer Tools",
      summary: "Inspect preview builds and regional rollout logs directly from your command menu.",
      bullets: [
        "Generate preview URLs on every commit",
        "Attach build failure traces automatically",
        "Run health checks before promotion",
      ],
      active: false,
      tone: "ink",
    },
    {
      slug: "billing",
      title: "Billing Gateway",
      host: "pay.nova.example",
      group: "Payments",
      summary: "Track subscriptions, invoices, and renewal alerts across customer accounts.",
      bullets: [
        "Sync subscription upgrades in real time",
        "Alert finance channels on failed charges",
        "Summarize monthly revenue per tenant",
      ],
      active: false,
      tone: "brand",
      accent: "#4F46E5",
    },
  ],
};

export function toIntegrationPickerData(response: IntegrationHubResponse): IntegrationPickerData {
  return {
    appName: response.workspace,
    integrations: response.entries.map((entry) => ({
      id: entry.slug,
      name: entry.title,
      domain: entry.host,
      category: entry.group,
      description: entry.summary,
      features: entry.bullets,
      connected: entry.active,
      tone: entry.tone,
      color: entry.accent,
    })),
  };
}

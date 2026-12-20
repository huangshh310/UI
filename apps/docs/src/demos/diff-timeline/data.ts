import type { DiffEdit, DiffTimelineAgent, DiffTimelineData } from "@matt-ui/ui";

export const DIFF_AGENT: DiffTimelineAgent = { id: "frontend", name: "Frontend agent" };
export const DIFF_RUN_END = 226;
export const DIFF_RUN_DURATION = 240;

export const DIFF_SAMPLE_EDITS: DiffEdit[] = [
  {
    at: 6,
    file: "app/page.tsx",
    added: 22,
    removed: 0,
    diff: [
      { type: "add", content: 'import { LandingPage } from "@/components/landing-page";' },
      { type: "add", content: "export default function Page() {" },
    ],
  },
  {
    at: 14,
    file: "components/landing-page.tsx",
    added: 39,
    removed: 0,
    diff: [
      { type: "add", content: 'import { Hero } from "@/components/hero";' },
      { type: "add", content: 'import { Pricing } from "@/components/pricing";' },
    ],
  },
  {
    at: 30,
    file: "components/hero.tsx",
    added: 43,
    removed: 0,
    diff: [
      { type: "add", content: "export function Hero() {" },
      { type: "add", content: '  return <section className="hero-grid">' },
    ],
  },
  {
    at: 46,
    file: "components/pricing.tsx",
    added: 6,
    removed: 28,
    diff: [
      { type: "remove", content: 'const PLANS = [{ name: "Starter", price: 9 },' },
      { type: "remove", content: '  { name: "Team", price: 29 }];' },
      { type: "add", content: 'import { PLANS } from "@/lib/plans";' },
    ],
  },
  {
    at: 58,
    file: "lib/brand.ts",
    added: 16,
    removed: 4,
    diff: [
      { type: "remove", content: 'export const tagline = "Build faster";' },
      { type: "add", content: 'export const tagline = "Ship faster";' },
    ],
  },
  {
    at: 70,
    file: "components/landing-page.tsx",
    added: 12,
    removed: 8,
    diff: [
      { type: "remove", content: '<a href="/signup" className="cta">Get started</a>' },
      { type: "add", content: '<a href="/signup" className="cta">Start free trial</a>' },
    ],
  },
  {
    at: 84,
    file: "public/hero.png",
    added: 0,
    removed: 0,
  },
  {
    at: 98,
    file: "app/page.tsx",
    added: 14,
    removed: 10,
    diff: [
      { type: "remove", content: "export const revalidate = 0;" },
      { type: "add", content: "export const revalidate = 3600;" },
    ],
  },
  {
    at: 118,
    file: "components/hero.tsx",
    added: 26,
    removed: 6,
    diff: [
      { type: "remove", content: '<h1 className="text-4xl">Welcome</h1>' },
      { type: "add", content: '<h1 className="text-5xl">Ship faster</h1>' },
    ],
  },
  {
    at: 132,
    file: "components/pricing.tsx",
    added: 20,
    removed: 12,
    diff: [
      { type: "remove", content: "const legacyDiscount = 0.2;" },
      { type: "add", content: "const usageTier = { seats: 5, price: 49 };" },
    ],
  },
  {
    at: 152,
    file: "components/landing-page.tsx",
    added: 23,
    removed: 6,
    diff: [
      { type: "remove", content: "/* testimonials */" },
      { type: "add", content: "<Testimonials items={CUSTOMERS} />" },
    ],
  },
  {
    at: 162,
    file: "components/hero.test.tsx",
    added: 58,
    removed: 0,
    diff: [
      { type: "add", content: 'it("renders the title", () => {' },
      { type: "add", content: '  render(<Hero title="Ship faster" />);' },
    ],
  },
  {
    at: 188,
    file: "components/hero.tsx",
    added: 7,
    removed: 9,
    diff: [
      { type: "remove", content: '<section className="hero">' },
      { type: "add", content: '<section className="hero-grid">' },
      { type: "add", content: '  <HeroArt alt="Product preview" />' },
    ],
  },
  {
    at: 200,
    file: "lib/brand.ts",
    added: 4,
    removed: 11,
    diff: [
      { type: "remove", content: "export const palette = { accent: '#7a5ee4' };" },
      { type: "add", content: "export const palette = { accent: '#6547d4' };" },
    ],
  },
  {
    at: 212,
    file: "components/hero.test.tsx",
    added: 28,
    removed: 0,
    diff: [
      { type: "add", content: 'it("loads the hero image eagerly", () => {' },
      { type: "add", content: '  expect(img).toHaveAttribute("fetchpriority", "high");' },
    ],
  },
];

export interface AgentRunApiResponse {
  runId: string;
  prTitle: string;
  worker: { key: string; displayName: string };
  totalSec: number;
  events: {
    offsetSec: number;
    filePath: string;
    insertions: number;
    deletions: number;
    preview?: { op: "add" | "remove" | "context"; line: string }[];
  }[];
}

export const AGENT_RUN_API_RESPONSE: AgentRunApiResponse = {
  runId: "run-782",
  prTitle: "PR #512 · 迁移令牌",
  worker: { key: "refactor-bot", displayName: "代码迁移助手" },
  totalSec: 180,
  events: [
    {
      offsetSec: 18,
      filePath: "packages/tokens/src/colors.css",
      insertions: 34,
      deletions: 12,
      preview: [
        { op: "remove", line: "--ui-surface: #ffffff;" },
        { op: "add", line: "--ui-surface: oklch(1 0 0);" },
      ],
    },
    {
      offsetSec: 65,
      filePath: "packages/ui/src/theme.ts",
      insertions: 28,
      deletions: 8,
    },
    {
      offsetSec: 124,
      filePath: "packages/ui/src/theme.test.ts",
      insertions: 42,
      deletions: 0,
    },
  ],
};

export const toDiffTimelineData = (res: AgentRunApiResponse): DiffTimelineData => ({
  agent: { id: res.worker.key, name: res.worker.displayName },
  context: res.prTitle,
  duration: res.totalSec,
  edits: res.events.map((ev) => ({
    at: ev.offsetSec,
    file: ev.filePath,
    added: ev.insertions,
    removed: ev.deletions,
    diff: ev.preview?.map((p) => ({ type: p.op, content: p.line })),
  })),
});

"use client";

/**
 * 示例：DiffTimeline 动态回放 Frontend agent 在 PR #214 中的 15 次编辑。
 * 运行中状态实时推进 elapsed，文件行依次进入、差异条生长、端点与像素标记呼吸；
 * 到达 3:46 后停留片刻并自动重播；prefers-reduced-motion 直接展示完成态。
 */
import { DiffTimeline } from "@matt-ui/ui";
import type { DiffEdit } from "@matt-ui/ui";
import { useEffect, useState, useSyncExternalStore } from "react";

const AGENT = { id: "frontend", name: "Frontend agent" };
const RUN_END = 226;
const RUN_DURATION = 240;
const TICK_MS = 80;
const STEP_SECONDS = 2;
const HOLD_MS = 2800;

const EDITS: DiffEdit[] = [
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

const reducedQuery = "(prefers-reduced-motion: reduce)";
function subscribeDiff(refresh: () => void) {
  const media = window.matchMedia(reducedQuery);
  media.addEventListener("change", refresh);
  return () => media.removeEventListener("change", refresh);
}
export function DiffTimelineBasic() {
  const reduced = useSyncExternalStore(
    subscribeDiff,
    () => window.matchMedia(reducedQuery).matches,
    () => false,
  );
  const [elapsed, update] = useState(0);
  const live = elapsed < RUN_END;
  useEffect(() => {
    if (reduced) return;
    const timer = setInterval(
      () => update((n) => (live ? Math.min(n + STEP_SECONDS, RUN_END) : 0)),
      live ? TICK_MS : HOLD_MS,
    );
    return () => clearInterval(timer);
  }, [live, reduced]);
  return (
    <div className="mx-auto w-full max-w-[580px]">
      <DiffTimeline
        agent={AGENT}
        context="PR #214"
        edits={EDITS}
        elapsed={reduced ? RUN_END : elapsed}
        duration={RUN_DURATION}
        live={!reduced && live}
      />
    </div>
  );
}

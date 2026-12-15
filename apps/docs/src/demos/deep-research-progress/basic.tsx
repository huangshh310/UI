"use client";
import { DeepResearchProgress, type ResearchSection, type ResearchSource } from "@matt-ui/motion";
import { useEffect, useState } from "react";
import Claude from "@lobehub/icons/es/Claude";
import Gemini from "@lobehub/icons/es/Gemini";
import OpenAI from "@lobehub/icons/es/OpenAI";
import Microsoft from "@lobehub/icons/es/Microsoft";
import Figma from "@lobehub/icons/es/Figma";
import GoogleCloud from "@lobehub/icons/es/GoogleCloud";
import Aws from "@lobehub/icons/es/Aws";
import Vercel from "@lobehub/icons/es/Vercel";
import Github from "@lobehub/icons/es/Github";
import { StripeLogo, IntercomLogo } from "@/demos/agent-mailroom/logos";
import { AgentGlyph } from "@/demos/agent-glyph";
const logos = {
  "stripe.com": <StripeLogo />,
  "github.blog": <Github size={14} />,
  "figma.com": <Figma.Color size={14} />,
  "atlassian.com": (
    <svg aria-hidden width="14" height="14" viewBox="0 0 24 24" className="fill-trail-strong">
      <path d="M7.12 11.084a.683.683 0 00-1.16.126L.075 22.974a.703.703 0 00.63 1.018h8.19a.678.678 0 00.63-.39c1.767-3.65.696-9.203-2.406-12.52zM11.434.386a15.515 15.515 0 00-.906 15.317l3.95 7.9a.703.703 0 00.628.388h8.19a.703.703 0 00.63-1.017L12.63.38a.664.664 0 00-1.196.006z" />
    </svg>
  ),
  "vercel.com": <Vercel size={14} />,
  "microsoft.com": <Microsoft.Color size={14} />,
  "intercom.com": <IntercomLogo />,
  "salesforce.com": (
    <svg aria-hidden width="14" height="14" viewBox="0 0 24 24" className="fill-trail">
      <path d="M10.006 5.415a4.195 4.195 0 013.045-1.306c1.56 0 2.954.9 3.69 2.205.63-.3 1.35-.45 2.1-.45 2.85 0 5.159 2.34 5.159 5.22s-2.31 5.22-5.176 5.22c-.345 0-.69-.044-1.02-.104a3.75 3.75 0 01-3.3 1.95c-.6 0-1.155-.15-1.65-.375A4.314 4.314 0 018.88 20.4a4.302 4.302 0 01-4.05-2.82c-.27.062-.54.076-.825.076-2.204 0-4.005-1.8-4.005-4.05 0-1.5.811-2.805 2.01-3.51-.255-.57-.39-1.2-.39-1.846 0-2.58 2.1-4.65 4.65-4.65 1.53 0 2.85.705 3.72 1.8" />
    </svg>
  ),
  "zendesk.com": (
    <svg aria-hidden width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12.914 2.904V16.29L24 2.905H12.914zM0 2.906C0 5.966 2.483 8.45 5.543 8.45s5.542-2.484 5.543-5.544H0zm11.086 4.807L0 21.096h11.086V7.713zm7.37 7.84c-3.063 0-5.542 2.48-5.542 5.543H24c0-3.06-2.48-5.543-5.543-5.543z" />
    </svg>
  ),
  "openai.com": <OpenAI size={14} />,
  "claude.com": <Claude.Color size={14} />,
  "ai.google.dev": <Gemini.Color size={14} />,
  "cloud.google.com": <GoogleCloud.Color size={14} />,
  "aws.amazon.com": <Aws.Color size={14} />,
};
const outline = [
  ["Pricing models in use", "Seats give way to credits plus usage"],
  ["What the big platforms charge", "Business plans include a starter allowance"],
  ["Paying per outcome", "Support teams buy resolved conversations"],
  ["Model costs and margins", "Long context changes the break-even point"],
  ["What to recommend", "Bundle a baseline and cap overages"],
];
const reading = [
  [
    "Billing for AI products",
    "stripe.com",
    "Meter requests and charge for usage above a base allowance.",
  ],
  [
    "Premium requests in Copilot",
    "github.blog",
    "Each plan includes a monthly allowance of premium requests.",
  ],
  ["AI credits on every plan", "figma.com", "Members share a workspace balance."],
  ["AI features and pricing", "atlassian.com", "Included credits scale with active seats."],
  [
    "v0 moves to credits",
    "vercel.com",
    "Rather than charging per message, v0 meters token usage against a monthly credit balance.",
  ],
  ["Productivity add-ons", "microsoft.com", "An add-on increases the allowance for a user."],
  ["Customer resolutions", "intercom.com", "Only resolved conversations count toward the bill."],
  ["Agent pricing", "salesforce.com", "An automated action consumes service credits."],
  ["Resolution quality", "zendesk.com", "Success depends on whether the ticket is reopened."],
  ["API pricing", "openai.com", "Input and output tokens have separate rates."],
  ["Model pricing", "claude.com", "Cached requests reduce input cost."],
  ["Batch pricing", "ai.google.dev", "A batch can be processed at a lower rate."],
  ["Credit controls", "vercel.com", "Set a budget for additional usage."],
  ["Cost alerts", "cloud.google.com", "Alerts notify the billing owner."],
  ["Usage dashboards", "aws.amazon.com", "Tag usage by team to track spending."],
] as const;
function researchData(count: number, deeper: string[]) {
  const sources: ResearchSource[] = reading.map(([title, domain, quote], i) => ({
    id: String(i),
    title,
    domain,
    logo: logos[domain],
    full: domain === "stripe.com" || domain === "intercom.com",
    quote,
    mark: quote.split(" ").slice(1, 4).join(" "),
    sections: [String(Math.floor(i / 3))],
    status: i < count ? "read" : i === count ? "reading" : "queued",
  }));
  const sections: ResearchSection[] = outline.map(([title, summary], i) => {
    const cites = sources.slice(i * 3, Math.min(count, (i + 1) * 3)).map((s) => s.id);
    return {
      id: String(i),
      title: title!,
      summary: cites.length === 3 ? summary : undefined,
      status: cites.length === 3 ? "done" : count >= i * 3 ? "writing" : "queued",
      cites: i === 0 && count >= 4 ? [...cites, "3"] : i === 3 ? ["0", ...cites] : cites,
      words: cites.length === 3 ? 580 : undefined,
      deeper: deeper.includes(String(i)),
    };
  });
  return { sources, sections };
}
export function DeepResearchProgressBasic() {
  const [count, advance] = useState(4);
  const [paused, pause] = useState(false);
  const [open, show] = useState(false);
  const [deeper, add] = useState<string[]>([]);
  const done = count === reading.length;
  useEffect(() => {
    if (paused || done || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => advance((n) => Math.min(n + 1, reading.length)), 3000);
    return () => clearInterval(timer);
  }, [paused, done]);
  const data = researchData(count, deeper);
  return (
    <div className="grid w-full min-w-0 gap-3 max-sm:-mx-7 max-sm:w-[calc(100%+3.5rem)] max-sm:shrink-0">
      <DeepResearchProgress
        {...data}
        question="How are SaaS companies pricing AI agents?"
        elapsed={count * 3 + 63}
        agent={{
          id: "research",
          name: "Research agent",
          icon: <AgentGlyph />,
          model: "Claude Opus 5.5",
          logo: <Claude.Color size={13} />,
        }}
        status={done ? "done" : paused ? "stopped" : "running"}
        onStop={() => pause(true)}
        onDeeper={(id) => add([...deeper, id])}
        onOpen={() => show(!open)}
      />
      {open && <ReportText {...data} />}
      {paused && !done && (
        <button
          type="button"
          className="justify-self-center rounded-md bg-card px-3 py-1 text-sm ring-1 ring-border"
          onClick={() => {
            pause(false);
            advance(count + 1);
          }}
        >
          Continue research
        </button>
      )}
    </div>
  );
}

function ReportText(data: { sections: ResearchSection[]; sources: ResearchSource[] }) {
  return (
    <article className="rounded-lg bg-card p-4 text-sm">
      <h3>How are SaaS companies pricing AI agents?</h3>
      {data.sections.map((s) => (
        <p key={s.id}>
          <strong>{s.title}</strong> · {s.summary}.{" "}
          {data.sources
            .filter((t) => s.cites?.includes(t.id))
            .map((t) => t.quote)
            .join(" ")}
        </p>
      ))}
    </article>
  );
}

"use client";
import { DecisionPipeline, type PipeRun, type PipeStep } from "@matt-ui/motion";
import { UserRound } from "lucide-react";
import { IntercomLogo, StripeLogo } from "@/demos/agent-mailroom/logos";
const steps: PipeStep[] = [
  { id: "extract", label: "Extract", kind: "extract", ask: "Amount and plan" },
  { id: "check", label: "Check", kind: "check", ask: "Charged twice?" },
  { id: "infer", label: "Infer", kind: "infer", ask: "Within refund policy?" },
  { id: "route", label: "Route", kind: "route", ask: "Who should handle this?" },
];
const source = { name: "Intercom", logo: <IntercomLogo /> };
const runs: PipeRun[] = [
  {
    id: "billing",
    source,
    title: "Charged twice for my plan",
    text: "I have two charges of $38 this morning on my Pro account.",
    results: {
      extract: { value: "$38 · Pro", wire: "amount: 38", ms: 0.42, cost: 0.00002 },
      check: { value: "true", score: 0.97, ms: 0.31, cost: 0.00001 },
      infer: { value: "true", score: 0.92, ms: 0.38, cost: 0.00002 },
      route: { value: "refund", score: 0.94, ms: 0.29, cost: 0.00001 },
    },
    action: {
      label: "Refund $38",
      status: "Refunded",
      via: "Stripe",
      logo: <StripeLogo />,
    },
  },
  {
    id: "review",
    source,
    title: "Two receipts",
    text: "I got two invoices. Please check my account.",
    results: {
      extract: { missing: true, value: "", ms: 0.55, cost: 0.00003 },
      route: { value: "review", score: 0.78, ms: 0.26, cost: 0.00001 },
    },
    action: {
      label: "Human review",
      person: true,
      via: "Billing support",
      logo: <UserRound size={16} />,
      status: "Assigned",
    },
  },
];
const data = { steps, runs };
export default function DecisionPipelineBasic() {
  return <DecisionPipeline data={data} />;
}

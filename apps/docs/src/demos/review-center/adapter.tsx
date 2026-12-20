"use client";

import { ReviewCenter } from "@matt-ui/motion";
import { APPROVAL_TICKET_PAYLOADS, REVIEW_DEMO_NOW, toReviewItems } from "./data";

export default function ReviewCenterAdapterDemo() {
  return (
    <ReviewCenter
      title="Approval Queue"
      data={APPROVAL_TICKET_PAYLOADS}
      adapter={toReviewItems}
      now={REVIEW_DEMO_NOW}
      onDecide={() => {}}
      onUndo={() => {}}
      onSkip={() => {}}
      labels={{
        reviewedSuffix: "reviewed",
        filterAll: "All",
        filterHigh: "High",
        filterUnsure: "Unsure",
        approve: "Approve",
        edit: "Edit",
        reject: "Reject",
        skip: "Skip",
        undo: "Undo",
        reasoning: "Reasoning",
        defaultReasons: ["Incorrect info", "High risk", "Unauthorized", "Other"],
      }}
    />
  );
}

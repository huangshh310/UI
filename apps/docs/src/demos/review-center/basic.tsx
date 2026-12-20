"use client";

import { ReviewCenter } from "@matt-ui/motion";
import { REVIEW_DEMO_ITEMS, REVIEW_DEMO_NOW } from "./data";

export default function ReviewCenterBasic() {
  return (
    <ReviewCenter
      data={REVIEW_DEMO_ITEMS}
      reviewed={24}
      total={30}
      now={REVIEW_DEMO_NOW}
      searchable
      onDecide={() => {}}
      onUndo={() => {}}
      onSkip={() => {}}
    />
  );
}

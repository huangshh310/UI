"use client";

import { ReviewCenter } from "@matt-ui/motion";
import { REVIEW_DEMO_ITEMS, REVIEW_DEMO_NOW } from "./data";

export default function ReviewCenterClassic() {
  return (
    <ReviewCenter
      surface="classic"
      title="发布审批台"
      data={REVIEW_DEMO_ITEMS.slice(2)}
      reviewed={18}
      total={22}
      now={REVIEW_DEMO_NOW}
      defaultFilter="unsure"
      reasons={["数据不准确", "超出授权范围", "需补充材料", "暂缓执行"]}
      onDecide={() => {}}
      onUndo={() => {}}
      onSkip={() => {}}
    />
  );
}

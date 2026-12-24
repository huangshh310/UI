"use client";

import { RevenueChat } from "@matt-ui/motion";
import { REVENUE_CHAT_SAMPLE_DATA } from "./data";

export default function RevenueChatClassicDemo() {
  return (
    <div className="mx-auto w-full max-w-[820px]">
      <RevenueChat data={REVENUE_CHAT_SAMPLE_DATA} surface="classic" className="h-[740px]" />
    </div>
  );
}

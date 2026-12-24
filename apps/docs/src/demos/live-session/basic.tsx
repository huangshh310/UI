"use client";

import { LiveSession } from "@matt-ui/motion";
import { LIVE_SESSION_SAMPLE_DATA } from "./data";

export default function LiveSessionBasicDemo() {
  return (
    <div className="mx-auto w-full max-w-[960px]">
      <LiveSession data={LIVE_SESSION_SAMPLE_DATA} live liveSimulation />
    </div>
  );
}

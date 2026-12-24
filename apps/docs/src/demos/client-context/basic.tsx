"use client";

import { ClientContext } from "@matt-ui/motion";
import { CLIENT_CONTEXT_SAMPLE_DATA } from "./data";

export default function ClientContextBasicDemo() {
  return (
    <div className="mx-auto w-full max-w-[820px]">
      <ClientContext data={CLIENT_CONTEXT_SAMPLE_DATA} />
    </div>
  );
}

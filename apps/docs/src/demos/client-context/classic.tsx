"use client";

import { ClientContext } from "@matt-ui/motion";
import { CLIENT_CONTEXT_SAMPLE_DATA } from "./data";

export default function ClientContextClassicDemo() {
  return (
    <div className="mx-auto w-full max-w-[820px]">
      <ClientContext variant="classic" data={CLIENT_CONTEXT_SAMPLE_DATA} />
    </div>
  );
}

"use client";

import { HandoffRelay } from "@matt-ui/ui";
import { BASIC_RELAY_DATA } from "./data";

export default function HandoffRelayBasic() {
  return (
    <HandoffRelay
      title="接力交接"
      task="总结二季度客户流失原因"
      data={BASIC_RELAY_DATA}
      autoPlay
      speed={1}
    />
  );
}

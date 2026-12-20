"use client";

import { ThreatModel } from "@matt-ui/motion";
import { SECURITY_AUDIT_API_RESPONSE, toThreatModelData } from "./data";

export default function ThreatModelAdapterDemo() {
  return (
    <div className="mx-auto w-full max-w-[44rem]">
      <ThreatModel
        title="Security audit topology"
        data={SECURITY_AUDIT_API_RESPONSE}
        adapter={toThreatModelData}
        onResolve={() => {}}
        labels={{
          externalBoundary: "External",
          encrypted: "TLS",
          plaintext: "Plaintext",
          piiRaw: "Raw PII",
          piiRedacted: "Redacted PII",
          regularData: "Standard data",
          resolveAction: "Mark resolved",
          resolvedPrefix: (text) => `Resolved: ${text}`,
          closeDetail: "Close details",
          nodeBoundaryMeta: (boundary, receivesPii) =>
            `Boundary: ${boundary} · PII: ${receivesPii ? "Inbound" : "None"}`,
        }}
      />
    </div>
  );
}

"use client";

import { ExperimentCard } from "@matt-ui/motion";
import { useState } from "react";
import { SIGNUP_EXPERIMENT_DATA } from "./data";

export default function ExperimentCardBasicDemo() {
  const [shippedMessage, setShippedMessage] = useState("");

  return (
    <div className="mx-auto grid w-full max-w-[340px] gap-2">
      <ExperimentCard
        data={SIGNUP_EXPERIMENT_DATA}
        trigger="hover"
        surface="clean"
        action={{
          label: (variant) => `全量发布 ${variant.key} →`,
          onClick: (variant) =>
            setShippedMessage(`已提交全量发布申请：方案 ${variant.key}（${variant.name}）`),
        }}
      />
      {shippedMessage && <p className="m-0 text-xs text-muted-foreground">{shippedMessage}</p>}
    </div>
  );
}

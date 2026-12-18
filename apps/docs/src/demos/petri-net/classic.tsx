"use client";

import { PetriNet, type PetriPlace, type PetriTransition } from "@matt-ui/ui";

const places: PetriPlace[] = [
  { id: "build", label: "构建完成", col: 0, row: 0, tokens: 1 },
  { id: "tests", label: "回归通过", col: 0, row: 1, tokens: 1 },
  { id: "live", label: "已上线", kind: "end", col: 2, row: 0.5 },
];

const transitions: PetriTransition[] = [
  {
    id: "approve",
    label: "确认上线",
    person: { name: "发布负责人" },
    col: 1,
    row: 0.5,
    inputs: ["build", "tests"],
    outputs: ["live"],
  },
];

export function PetriNetClassic() {
  return (
    <PetriNet
      className="max-w-lg"
      name="生产环境审批"
      surface="classic"
      places={places}
      transitions={transitions}
    />
  );
}

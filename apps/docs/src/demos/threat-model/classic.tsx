"use client";

import {
  ThreatModel,
  type ThreatBoundary,
  type ThreatFlow,
  type ThreatNode,
} from "@matt-ui/motion";

const NODES: readonly ThreatNode[] = [
  { id: "dev", name: "开发者", kind: "person", col: 0, row: 0 },
  { id: "bot", name: "代码审查代理", kind: "agent", col: 1, row: 0 },
  { id: "vault", name: "密钥库", kind: "store", col: 2, row: 0 },
];

const BOUNDARIES: readonly ThreatBoundary[] = [
  { id: "ci", label: "CI 沙箱边界", nodes: ["bot", "vault"] },
];

const FLOWS: readonly ThreatFlow[] = [
  { id: "c1", from: "dev", to: "bot", label: "提交 PR 差异", data: "internal", encrypted: true },
  {
    id: "c2",
    from: "bot",
    to: "vault",
    label: "读取部署 Token",
    data: "secret",
    risk: { level: "medium", title: "只读代理持有写权限凭据", fix: "收敛为只读临时凭据" },
  },
];

export function ThreatModelClassic() {
  return (
    <div className="mx-auto w-full max-w-[44rem]">
      <ThreatModel
        boundaries={BOUNDARIES}
        flows={FLOWS}
        name="CI 代理权限边界审查"
        nodes={NODES}
        surface="classic"
      />
    </div>
  );
}

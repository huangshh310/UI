import { CaseModel } from "@matt-ui/ui";

export function CaseModelManual() {
  return (
    <CaseModel
      className="mx-auto max-w-[572px]"
      name="售后 #318"
      detail="重复扣款"
      stages={[
        { id: "check", label: "审核" },
        { id: "pay", label: "处理" },
      ]}
      items={[{ id: "receipt", label: "支付凭证" }]}
      tasks={[
        {
          id: "confirm",
          stage: "check",
          label: "确认退款",
          by: "客服主管",
          kind: "person",
          entry: ["receipt"],
        },
        {
          id: "return",
          stage: "pay",
          label: "原路退回 ¥320",
          by: "支付服务",
          kind: "tool",
          takes: 1200,
          entry: ["confirm"],
        },
      ]}
      milestones={[{ id: "end", stage: "pay", label: "退款完成", entry: ["return"] }]}
      autoApprove={false}
      loop={false}
    />
  );
}

import { BeliefTrail } from "@matt-ui/ui";
import { RELEASE_CHECKS } from "./data";

export default function BeliefTrailDecision() {
  return (
    <BeliefTrail
      className="mx-auto max-w-[620px]"
      title="发布评估"
      question="键盘焦点检查通过了吗？"
      labels={{ no: "暂缓", yes: "通过" }}
      agent={{ id: "qa", name: "测试助手", color: "var(--ui-success)" }}
      prior={40}
      data={RELEASE_CHECKS}
    />
  );
}

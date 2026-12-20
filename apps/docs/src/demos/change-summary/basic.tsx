"use client";

/**
 * 示例：ChangeSummary 周报面板——每行一个指标，按好坏着色趋势，
 * 数值滚动 tween，hover 行浮现基期值，迷你走势补充变化形态。
 * 每 6 秒在两组快照间切换，演示数值变化时的滚动动画；点击行回传指标。
 */
import { ChangeSummary } from "@matt-ui/ui";
import { useEffect, useState } from "react";
import { SNAPSHOT_A, SNAPSHOT_B } from "./data";

export default function ChangeSummaryBasicDemo() {
  const [flipped, setFlipped] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    const timer = setInterval(() => setFlipped((prev) => !prev), 6000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="grid w-full max-w-xl gap-2">
      <ChangeSummary
        title="本周变化"
        period="近 7 天"
        data={flipped ? SNAPSHOT_B : SNAPSHOT_A}
        onMetricSelect={(item) => setSelected(item.label)}
        footer="趋势颜色按「对业务是好是坏」而非涨跌方向着色；悬停任一行可查看上期基期值。"
      />
      <p className="m-0 text-xs text-muted-foreground" aria-live="polite">
        {selected ? `已选中：${selected}` : "点击任一指标行查看回调载荷"}
      </p>
    </div>
  );
}

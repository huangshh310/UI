/**
 * 示例：Meter 的基本用法。
 */
import { Meter } from "@matt-ui/ui";

const MeterBasic = () => (
  <div className="w-full max-w-sm space-y-4">
    <Meter label="存储用量" value={64} showValue />
    <Meter
      label="席位使用"
      value={7}
      max={10}
      tone="warning"
      showValue
      formatValue={(value, percent) => `${value} / 10 席 · ${percent}%`}
    />
  </div>
);

export default MeterBasic;

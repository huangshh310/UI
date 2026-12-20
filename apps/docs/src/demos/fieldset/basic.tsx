/**
 * 示例：Fieldset 的基本用法。
 */
import { Fieldset, Input } from "@matt-ui/ui";

const FieldsetBasic = () => (
  <Fieldset legend="通知偏好" description="这些设置只影响当前工作区。">
    <div className="grid gap-3 sm:grid-cols-2">
      <Input aria-label="通知邮箱" placeholder="notify@example.com" />
      <Input aria-label="Webhook 地址" placeholder="https://example.com/hook" />
    </div>
  </Fieldset>
);

export default FieldsetBasic;

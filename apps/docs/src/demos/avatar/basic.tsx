/**
 * 示例：Avatar 的基本用法。
 */
import { Avatar } from "@matt-ui/ui";

const AvatarBasic = () => (
  <div className="flex items-center gap-3">
    <Avatar name="Ada Lovelace" size="sm" />
    <Avatar name="Grace Hopper" />
    <Avatar name="Katherine Johnson" size="lg" fallback="KJ" />
  </div>
);

export default AvatarBasic;

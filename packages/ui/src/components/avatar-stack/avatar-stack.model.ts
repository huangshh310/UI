/**
 * AvatarStack 的默认文案。
 */
import type { AvatarStackLabels } from "./avatar-stack.types.js";

export const DEFAULT_AVATAR_STACK_LABELS: AvatarStackLabels = {
  status: { online: "在线", busy: "忙碌", away: "离开", offline: "离线" },
  tooltip: (name, role) => (role ? `${name} · ${role}` : name),
  overflow: (count) => `还有 ${count} 位成员`,
  overflowNames: (names) => names.join("、"),
};

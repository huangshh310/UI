/**
 * SettingsBlock 的默认文案与草稿 / 已保存快照状态。
 */
import { useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  SettingsBlockBaseProps,
  SettingsBlockLabels,
  WorkspaceSettingsState,
} from "./settings-block.types.js";

export const DEFAULT_SETTINGS_BLOCK_LABELS: SettingsBlockLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无可配置的区域与成员",
  regionTitle: "默认部署区域",
  regionDescription: "用于新建边缘函数与静态站点。",
  regionField: "部署区域",
  membersTitle: "协作成员",
  membersOnline: (count) => `${count} 人在线`,
  membersSummary: (count) => `当前共 ${count} 位拥有发布权限的成员。`,
  notificationsTitle: "通知与质量门禁",
  releaseAlert: "发布状态告警",
  releaseAlertDescription: "生产构建失败或回滚时第一时间通知。",
  auditAlert: "无障碍回归巡检",
  auditAlertDescription: "每日构建后自动发送双主题 axe 对比度摘要。",
  dirty: "有未保存的更改",
  saved: "设置已保存",
  idle: "更改将在保存后立即生效",
  reset: "重置",
  save: "保存设置",
};

export const isSameSettings = (a: WorkspaceSettingsState, b: WorkspaceSettingsState) =>
  a.region === b.region && a.releaseAlert === b.releaseAlert && a.auditAlert === b.auditAlert;

type DraftOptions = Pick<
  SettingsBlockBaseProps,
  "value" | "defaultValue" | "onValueChange" | "onSave" | "onReset"
>;

/**
 * 草稿与已保存快照：受控时草稿即 value。
 * 外部替换 value（不是本组件刚回报的值，例如异步载入了服务端配置）时，
 * 已保存快照同步为该值，避免重置回到过期的初始快照。
 */
export const useSettingsDraft = ({
  value,
  defaultValue,
  onValueChange,
  onSave,
  onReset,
}: DraftOptions) => {
  const [inner, setInner] = useState<WorkspaceSettingsState>(() => ({
    region: "",
    releaseAlert: true,
    auditAlert: true,
    ...defaultValue,
  }));
  const draft = value ?? inner;
  const [committed, setCommitted] = useState(draft);
  const [saved, setSaved] = useState(false);
  const [emitted, setEmitted] = useState<WorkspaceSettingsState>();
  const [seenValue, setSeenValue] = useState(value);

  if (value !== seenValue) {
    setSeenValue(value);
    if (value && !(emitted && isSameSettings(value, emitted))) {
      setCommitted(value);
      setSaved(false);
    }
  }

  const emit = (next: WorkspaceSettingsState) => {
    if (value === undefined) setInner(next);
    setEmitted(next);
    setSaved(false);
    onValueChange?.(next);
  };

  return {
    draft,
    saved,
    dirty: !isSameSettings(draft, committed),
    update: (patch: Partial<WorkspaceSettingsState>) => emit({ ...draft, ...patch }),
    reset: () => {
      emit(committed);
      onReset?.(committed);
    },
    save: () => {
      setCommitted(draft);
      setSaved(true);
      onSave?.(draft);
    },
  };
};

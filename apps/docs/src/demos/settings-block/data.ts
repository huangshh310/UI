/**
 * SettingsBlock 示例数据。正式组件不内置任何区域或成员数据，这里的数据只服务于展示站示例。
 */
import type { SettingsBlockData } from "@matt-ui/ui";

export const WORKSPACE_SETTINGS_DATA: SettingsBlockData = {
  regions: [
    {
      value: "ap-northeast-1",
      label: "东京（ap-northeast-1）",
      description: "亚太低延迟首选边缘节点",
      badge: "14ms",
      dot: "success",
    },
    {
      value: "ap-southeast-1",
      label: "新加坡（ap-southeast-1）",
      description: "东南亚跨区均衡节点",
      badge: "19ms",
      dot: "success",
    },
    {
      value: "eu-central-1",
      label: "法兰克福（eu-central-1）",
      description: "欧洲合规与 GDPR 数据驻留",
      badge: "28ms",
      dot: "signal",
    },
  ],
  members: [
    { id: "1", name: "林知远", role: "管理员", initials: "林", status: "online" },
    { id: "2", name: "周宁", role: "架构师", initials: "周", status: "online" },
    { id: "3", name: "陈屿", role: "设计师", initials: "陈" },
    { id: "4", name: "许澄", role: "测试", initials: "许" },
    { id: "5", name: "陆川", role: "开发", initials: "陆" },
  ],
};

/** 后端返回的原始结构：字段命名由业务接口决定 */
export interface WorkspaceApiResponse {
  edgeZones: { code: string; city: string; latencyMs: number; compliance?: string }[];
  publishers: { uid: string; displayName: string; title: string; online: boolean }[];
}

export const WORKSPACE_API_RESPONSE: WorkspaceApiResponse = {
  edgeZones: [
    { code: "us-east-1", city: "Virginia", latencyMs: 22 },
    { code: "us-west-2", city: "Oregon", latencyMs: 31 },
    { code: "eu-west-1", city: "Dublin", latencyMs: 47, compliance: "GDPR" },
  ],
  publishers: [
    { uid: "u-01", displayName: "Avery Chen", title: "Owner", online: true },
    { uid: "u-02", displayName: "Jordan Lee", title: "Release manager", online: false },
    { uid: "u-03", displayName: "Sam Rivera", title: "Engineer", online: true },
  ],
};

export const toSettingsBlockData = (res: WorkspaceApiResponse): SettingsBlockData => ({
  regions: res.edgeZones.map((zone) => ({
    value: zone.code,
    label: `${zone.city} (${zone.code})`,
    description: zone.compliance ? `${zone.compliance} data residency` : undefined,
    badge: `${zone.latencyMs}ms`,
    dot: zone.latencyMs < 30 ? "success" : "signal",
  })),
  members: res.publishers.map((person) => ({
    id: person.uid,
    name: person.displayName,
    role: person.title,
    status: person.online ? "online" : "offline",
  })),
});

"use client";

/**
 * 示例：紧凑密度——团队成员表，状态以语义色徽章呈现。
 */
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@matt-ui/ui";

const MEMBERS = [
  { name: "林晚舟", role: "前端工程师", team: "控制台", status: "online" as const },
  { name: "沈知遥", role: "后端工程师", team: "计费", status: "busy" as const },
  { name: "顾清让", role: "产品经理", team: "控制台", status: "offline" as const },
  { name: "苏映雪", role: "视觉设计师", team: "品牌", status: "online" as const },
  { name: "陆既明", role: "SRE", team: "基础设施", status: "busy" as const },
];

const STATUS_META = {
  online: { label: "在线", className: "bg-success/12 text-success dark:bg-success/18" },
  busy: { label: "忙碌", className: "bg-warning/14 text-warning dark:bg-warning/18" },
  offline: {
    label: "离线",
    className: "bg-foreground/8 text-muted-foreground dark:bg-foreground/12",
  },
};

export default function TableDenseDemo() {
  return (
    <div className="w-full max-w-lg">
      <Table density="compact" aria-label="团队成员">
        <TableCaption>按团队分组的核心成员状态一览。</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>姓名</TableHead>
            <TableHead>角色</TableHead>
            <TableHead>团队</TableHead>
            <TableHead className="text-right">状态</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {MEMBERS.map((member) => {
            const status = STATUS_META[member.status];
            return (
              <TableRow key={member.name}>
                <TableCell className="font-medium">{member.name}</TableCell>
                <TableCell className="text-muted-foreground">{member.role}</TableCell>
                <TableCell className="text-muted-foreground">{member.team}</TableCell>
                <TableCell className="text-right">
                  <span
                    className={`inline-flex h-5 items-center rounded-full px-2 text-[10px] leading-none font-medium whitespace-nowrap ${status.className}`}
                  >
                    {status.label}
                  </span>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}

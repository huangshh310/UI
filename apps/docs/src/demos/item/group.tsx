"use client";
/**
 * ItemGroup 列表：紧凑行、行分隔与哑色表面。
 * 真实列表场景显式声明 role=list/listitem;行分隔线对辅助技术隐藏,
 * 容器 overflow-hidden 承载圆角使各行保持直角拼接。
 */
import { Fragment } from "react";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from "@matt-ui/ui";
import { Database, HardDrive, KeyRound } from "lucide-react";

const SERVICES = [
  { icon: KeyRound, name: "auth-service", detail: "运行中 · 延迟 12ms" },
  { icon: Database, name: "postgres-main", detail: "运行中 · 连接 38/100" },
  { icon: HardDrive, name: "storage-cn-1", detail: "容量 71% · 每月自检通过" },
];

export default function ItemGroupDemo() {
  return (
    <div className="mx-auto w-full max-w-md">
      {/* eslint-disable-next-line jsx-a11y/prefer-tag-over-role -- 行是 flex-wrap 三段式组合基元,原生 ul/li 无法承载行内媒体/内容/操作分区布局 */}
      <ItemGroup role="list" className="overflow-hidden rounded-lg border border-border">
        {SERVICES.map((service, index) => (
          <Fragment key={service.name}>
            {index > 0 && <ItemSeparator aria-hidden="true" />}
            {/* eslint-disable-next-line jsx-a11y/prefer-tag-over-role -- 同上:行组合基元非原生 li */}
            <Item role="listitem" size="sm" variant="muted" className="rounded-none">
              <ItemMedia>
                <service.icon className="size-4 text-muted-foreground" />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>{service.name}</ItemTitle>
                <ItemDescription className="line-clamp-1">{service.detail}</ItemDescription>
              </ItemContent>
            </Item>
          </Fragment>
        ))}
      </ItemGroup>
    </div>
  );
}

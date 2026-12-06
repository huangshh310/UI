"use client";

/**
 * DomainConnect：引导配置域名解析与证书签发的连接面板，逐条复制记录并验证时地图节点将随全球传播逐一点亮。
 */
import { UxElement } from "../ux-element/index.js";
import { DOMAIN_CONNECT_SPEC } from "./domain-connect.data.js";
import type { DomainConnectProps } from "./domain-connect.types.js";

export const DomainConnect = (props: DomainConnectProps) => (
  <UxElement spec={DOMAIN_CONNECT_SPEC} {...props} />
);

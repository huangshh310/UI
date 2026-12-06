"use client";

/**
 * QrShareCard：二维码链接分享卡片实时编码生成可扫码的 SVG 图形并带入场扫描光束，点击复制后转为绿色对勾。
 */
import { UxElement } from "../ux-element/index.js";
import { QR_SHARE_CARD_SPEC } from "./qr-share-card.data.js";
import type { QrShareCardProps } from "./qr-share-card.types.js";

export const QrShareCard = (props: QrShareCardProps) => (
  <UxElement spec={QR_SHARE_CARD_SPEC} {...props} />
);

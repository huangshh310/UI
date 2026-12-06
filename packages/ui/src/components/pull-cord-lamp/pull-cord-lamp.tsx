"use client";

/**
 * PullCordLamp：物理弹簧拉线吊灯，下拉木珠松手后拉绳与灯罩随之弹性摇摆，灯泡轻闪后倾泻暖光，再拉则缓缓熄灭。
 */
import { UxElement } from "../ux-element/index.js";
import { PULL_CORD_LAMP_SPEC } from "./pull-cord-lamp.data.js";
import type { PullCordLampProps } from "./pull-cord-lamp.types.js";

export const PullCordLamp = (props: PullCordLampProps) => (
  <UxElement spec={PULL_CORD_LAMP_SPEC} {...props} />
);

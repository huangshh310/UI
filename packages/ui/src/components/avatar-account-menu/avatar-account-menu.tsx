"use client";

/**
 * AvatarAccountMenu：从用户头像处弹性展开的账户操作菜单，菜单项依次浮现并支持键盘导航与折叠收起。
 */
import { UxElement } from "../ux-element/index.js";
import { AVATAR_ACCOUNT_MENU_SPEC } from "./avatar-account-menu.data.js";
import type { AvatarAccountMenuProps } from "./avatar-account-menu.types.js";

export const AvatarAccountMenu = (props: AvatarAccountMenuProps) => (
  <UxElement spec={AVATAR_ACCOUNT_MENU_SPEC} {...props} />
);

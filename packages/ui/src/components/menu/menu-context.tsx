"use client";

/**
 * Menu 的持久化状态 Context。
 *
 * 菜单弹层关闭即从 DOM 卸载，若把非受控复选/单选状态留在项内，重开即丢回默认值。
 * 因此在 Menu 根（不随弹层卸载）持有一张按项 id 索引的状态表，项读写均穿透到根。
 */
import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";

interface MenuPersistentStore {
  values: Map<string, boolean | string>;
}

const MenuPersistentContext = createContext<MenuPersistentStore | null>(null);

export const MenuPersistentProvider = ({ children }: { children: ReactNode }) => {
  // 懒初始化一次，避免在渲染期写 ref
  const [store] = useState<MenuPersistentStore>(() => ({ values: new Map() }));
  return <MenuPersistentContext.Provider value={store}>{children}</MenuPersistentContext.Provider>;
};

/**
 * 复选/单选项的持久非受控状态：受控时返回受控值，否则读写根级状态表。
 * 弹层重挂载后仍保持上次选择。
 */
export const usePersistentMenuState = <T extends boolean | string>(
  key: string,
  controlled: T | undefined,
  defaultValue: T,
): readonly [T, (next: T) => void] => {
  const store = useContext(MenuPersistentContext);
  const [, forceRender] = useState(0);

  if (controlled !== undefined) {
    return [controlled, () => undefined] as const;
  }

  return [
    (store?.values.get(key) as T | undefined) ?? defaultValue,
    (next: T) => {
      store?.values.set(key, next);
      forceRender((n) => n + 1);
    },
  ] as const;
};

/**
 * Cascader 的类型定义。
 * 数据模型、选择契约、异步加载、搜索范围、页脚动作与全量可翻译文案。
 */
import type { ReactNode } from "react";

/** 树中的一个节点。嵌套（children）与扁平邻接（getParent）两种输入形状共用。 */
export interface CascaderNode<T = unknown> {
  /** 全树唯一的稳定 id，也是提交后的选中值；重复 value 会静默丢弃后出现的行 */
  value: string;
  label: string;
  /** 行首图标或头像微件 */
  icon?: ReactNode;
  /** 第二行补充说明 */
  description?: string;
  /** 行尾紧凑附加文本（例如计数或编码） */
  badge?: string;
  /** 行首状态圆点颜色 */
  dot?: CascaderDot;
  /** 列出但不可选中或展开；挂在分支上时整个子树都不可选 */
  disabled?: boolean;
  /** 先于加载声明这是一个分支；异步节点没有它会被当作叶子 */
  hasChildren?: boolean;
  /** 行尾计数。默认取已知子节点数，异步节点可显式覆盖 */
  count?: number;
  /** 额外的搜索命中词 */
  keywords?: string[];
  /** 消费者自承载的数据载荷，selectable 谓词与 renderLabel 可读取 */
  data?: T;
  children?: CascaderNode<T>[];
}

export type CascaderDot = "signal" | "success" | "warning" | "destructive" | "muted";

/** 面板布局模式：下钻替换层级、Miller 多列并排、原地展开树 */
export type CascaderMode = "drill" | "columns" | "tree";

/** 搜索范围：仅当前层级、当前位置之下的整棵子树、或整棵树 */
export type CascaderSearchScope = "level" | "deep" | "global";

/** 哪些节点可以被提交为选中值：仅叶子、任意层级、或自定义谓词 */
export type CascaderSelectable<T = unknown> = "leaf" | "any" | ((node: CascaderNode<T>) => boolean);

export type CascaderCollapse = "middle" | "start" | "none";

export type CascaderValueDisplay = "path" | "leaf" | "count";

export type CascaderChangeReason = "select" | "deselect" | "clear";

/** onValueChange 的第二参数：已解析的节点与路径，免去使用方二次查找 */
export interface CascaderChangeDetails<T = unknown> {
  /** 被提交或切换的节点；清空选择时为 null */
  node: CascaderNode<T> | null;
  /** node 的祖先链，根在前、node 在后 */
  path: CascaderNode<T>[];
  /** 当前全部选中节点 */
  nodes: CascaderNode<T>[];
  reason: CascaderChangeReason;
}

/** 一条页脚命令。刻意与 CascaderNode 不同构，命令永远不会进入候选环、过滤或选中集 */
export interface CascaderActionItem {
  /** 稳定 key。缺省时回退到字符串 label，再回退到下标 */
  value?: string;
  label: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
  /** items 存在时忽略——该行改为打开侧边子菜单 */
  onSelect?: () => void;
  /** 把该行变为子菜单触发器。刻意只支持一层 */
  items?: CascaderActionItem[];
  /** 连续的同名单元会归并到同一个分组标题下 */
  group?: string;
}

/** 交给 getChildren 与 resolvePath 的上下文 */
export interface CascaderLoadContext {
  /** 请求被取代、组件卸载或弹层关闭时中止 */
  signal: AbortSignal;
  /** 下一页游标，首页为空 */
  cursor?: string;
  reason?: "level" | "more" | "retry";
}

/** getChildren 的返回值；直接返回数组也可接受 */
export interface CascaderLoadResult<T = unknown> {
  items: CascaderNode<T>[];
  nextCursor?: string;
  /** 缺省时按是否给出 nextCursor 推断 */
  hasMore?: boolean;
}

/** 归一化后的树索引：按 items 身份建一次，各模式共享 */
export interface CascaderIndex<T = unknown> {
  byValue: Map<string, CascaderNode<T>>;
  /** 以父节点 value 为键的子节点表；根层挂在 ROOT_KEY 下 */
  childrenOf: Map<string, CascaderNode<T>[]>;
  parentOf: Map<string, string | null>;
  depthOf: Map<string, number>;
  roots: CascaderNode<T>[];
  /** 深度优先稳定序的全部节点，深度搜索使用 */
  all: CascaderNode<T>[];
}

/** 树模式铺平后的一行 */
export interface CascaderFlatNode<T = unknown> {
  node: CascaderNode<T>;
  depth: number;
  branch: boolean;
  expanded: boolean;
  setSize: number;
  posInSet: number;
}

/** 折叠后的一段路径渲染单元 */
export type CascaderPathSegment<T = unknown> =
  { type: "node"; node: CascaderNode<T> } | { type: "ellipsis"; hidden: CascaderNode<T>[] };

/**
 * 全部面向用户的文案，组件不硬编码任何字符串。
 * 以 Announcement 结尾的键只出现在实时播报区，不渲染在屏幕上。
 */
export interface CascaderLabels {
  /** parentLabel 在根层与全局搜索时为空 */
  search: string | ((parentLabel?: string) => string);
  back: string;
  /** 某层第一页的加载文案；loadingMore 是后续页，loadMore 是空闲时的分页行 */
  loading: string;
  loadingMore: string;
  loadMore: string;
  error: string;
  retry: string;
  empty: string;
  /** 没有 placeholder 属性时触发器的占位文案 */
  placeholder: string;
  /** display="count" 时触发器的渲染 */
  selectedCount: (count: number) => string;
  /** chips=false 多选回显的并列分隔符 */
  listSeparator: string;
  breadcrumbLabel: string;
  chipsLabel: string;
  removeChip: (label: string) => string;
  /** 路径段之间的分隔符；并非所有语言都写成斜杠 */
  pathSeparator: string;
  /** 没有父节点可冠名时根层的名字 */
  rootLevel: string;
  itemCount: (count: number) => string;
  /** 追加在分支行无障碍名之后：它会打开另一层列表 */
  branchAffordance: string;
  /** 多列回放行是普通按钮，不能携带 aria-selected，选中态写进名字 */
  selectedState: string;
  partiallySelectedState: string;
  columnsLabel: string;
  actionsLabel: string;
  panelLabel: string;
  clearLabel: string;
  /** 按模式与书写方向各读一次：层级键在 RTL 下镜像 */
  keyboardHint: (mode: CascaderMode, dir: "ltr" | "rtl") => string;
  rootAnnouncement: (count: number) => string;
  levelAnnouncement: (parentLabel: string, depth: number, count: number) => string;
  expandedAnnouncement: (label: string, count: number) => string;
  collapsedAnnouncement: (label: string) => string;
  resultsAnnouncement: (count: number) => string;
  maxReachedAnnouncement: (max: number) => string;
  /** count 是被连带扫入或移出的后代数；selecting 为方向 */
  cascadeAnnouncement: (label: string, count: number, selecting: boolean) => string;
}

interface CascaderBaseProps<T = unknown> {
  /** 层级数据。getParent 存在时按扁平邻接表解读 */
  items: CascaderNode<T>[];
  /** 扁平邻接数据中取父指针的函数（例如数据库直接返回的行） */
  getParent?: (node: CascaderNode<T>) => string | null | undefined;
  /** 面板布局模式，默认 drill */
  mode?: CascaderMode;
  /** 不使用浮动弹层、就地嵌入面板 */
  inline?: boolean;
  /** 哪些节点可提交，默认仅叶子 */
  selectable?: CascaderSelectable<T>;
  /** 触发器回显方式，默认 path */
  display?: CascaderValueDisplay;
  /** 路径折叠前最多可见的段数，默认 3 */
  maxSegments?: number;
  /** 路径折叠位置，默认 middle */
  collapse?: CascaderCollapse;
  /** 是否在面板内提供搜索输入框，默认是 */
  searchable?: boolean;
  /** 搜索范围，默认 level */
  searchScope?: CascaderSearchScope;
  /** 异步取子级。node 为 null 表示根层；仅在分支声明 hasChildren 且静态数据未给出 children 时触发 */
  getChildren?: (
    node: CascaderNode<T> | null,
    context: CascaderLoadContext,
  ) => Promise<CascaderNode<T>[] | CascaderLoadResult<T>>;
  /** 解析一个选中值的祖先链（异步场景下让触发器能回显路径），根在前、叶子在后 */
  resolvePath?: (value: string) => Promise<CascaderNode<T>[]>;
  /** 受控导航路径（分支 value 数组，最深在后） */
  path?: string[];
  defaultPath?: string[];
  onPathChange?: (path: string[]) => void;
  /** 受控搜索词 */
  inputValue?: string;
  defaultInputValue?: string;
  onInputValueChange?: (query: string) => void;
  /** 受控弹层开关 */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** 树模式受控展开分支 */
  expanded?: string[];
  defaultExpanded?: string[];
  onExpandedChange?: (expanded: string[]) => void;
  /** 长层级虚拟化（drill 与 tree 模式），默认关 */
  virtualized?: boolean;
  /** 页脚命令列表 */
  footerActions?: CascaderActionItem[];
  /** 覆盖任意界面文案与播报文案 */
  labels?: Partial<CascaderLabels>;
  /** 自定义行内容渲染；返回 null 时回落到默认行 */
  renderLabel?: (node: CascaderNode<T>) => ReactNode;
  /** 单选提交后是否关闭弹层，默认是 */
  closeOnSelect?: boolean;
  /** 多选触发器是否以可移除芯片回显，默认是 */
  chips?: boolean;
  /** 是否允许清空选中，默认是 */
  clearable?: boolean;
  /** 打开时是否导航到选中值所在层级，默认是（树模式不适用） */
  revealSelection?: boolean;
  /** 标签文本，自动关联触发器 */
  label?: string;
  placeholder?: string;
  hint?: string;
  error?: string;
  name?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  "aria-label"?: string;
  variant?: "default" | "filled" | "elevated";
  size?: "sm" | "md" | "lg";
  radius?: "md" | "lg" | "pill";
}

export interface CascaderSingleProps<T = unknown> extends CascaderBaseProps<T> {
  multiple?: false;
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null, details: CascaderChangeDetails<T>) => void;
  max?: never;
  cascade?: never;
}

export interface CascaderMultipleProps<T = unknown> extends CascaderBaseProps<T> {
  multiple: true;
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[], details: CascaderChangeDetails<T>) => void;
  /** 选中数量上限；超过上限的拾取会被拒绝并播报 */
  max?: number;
  /** 勾选分支时连带整个已知子树，默认关 */
  cascade?: boolean;
}

export type CascaderProps<T = unknown> = CascaderSingleProps<T> | CascaderMultipleProps<T>;

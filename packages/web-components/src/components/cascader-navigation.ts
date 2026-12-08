/** matt-cascader 的导航状态机：当前下钻路径 + 搜索词，变更后统一收尾（清输入、清高亮、触发重同步）。 */

export class CascaderNavigation {
  path: string[] = [];
  query = "";

  constructor(
    private readonly readInput: () => HTMLInputElement | undefined,
    private readonly clearHighlight: () => void,
    private readonly invalidate: () => void,
  ) {}

  /** 路径变更的统一收尾：清空输入框文本、重置行高亮、触发 DOM 重同步 */
  private settle(): void {
    const input = this.readInput();
    if (input) input.value = "";
    this.clearHighlight();
    this.invalidate();
  }

  /** 搜索词来自输入框本身，不回写输入框，只清高亮并重同步 */
  setQuery(query: string): void {
    this.query = query;
    this.clearHighlight();
    this.invalidate();
  }

  /** 下钻一层分支 */
  drill(branchValue: string): void {
    this.path = [...this.path, branchValue];
    this.query = "";
    this.settle();
  }

  /** 退回父层 */
  pop(): void {
    this.path = this.path.slice(0, -1);
    this.query = "";
    this.settle();
  }

  /** 面包屑跳层：depth 为目标链深度（0 即根层） */
  jumpTo(depth: number): void {
    this.path = this.path.slice(0, depth);
    this.query = "";
    this.settle();
  }

  /** 打开时按已选值的祖先链恢复所在层级 */
  reveal(chainValues: string[]): void {
    this.path = chainValues;
    this.query = "";
    this.settle();
  }

  /** form.reset 等整体重置：回到根层并清空搜索（DOM 同步由调用方统一触发） */
  reset(): void {
    this.path = [];
    this.query = "";
  }
}

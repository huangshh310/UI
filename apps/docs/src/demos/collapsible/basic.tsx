/**
 * 示例：Collapsible 的基本用法。
 */
import { Collapsible } from "@matt-ui/ui";

const CollapsibleBasic = () => (
  <div className="w-full max-w-md">
    <Collapsible trigger={<span>高级同步选项</span>}>
      仅在窗口前台运行时同步，并在网络恢复后自动重试失败任务。
    </Collapsible>
  </div>
);

export default CollapsibleBasic;

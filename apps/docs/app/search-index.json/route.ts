/**
 * 命令面板检索索引：构建期生成的静态 JSON。
 * 面板首次打开（或指针移到搜索按钮上）时才下载，索引不再内联进每个页面的 HTML 与 RSC 负载。
 */
import { COMMAND_ITEMS } from "@/command/command-items";

export const dynamic = "force-static";

export const GET = () => Response.json(COMMAND_ITEMS);

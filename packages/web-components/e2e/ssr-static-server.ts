/**
 * SSR 浏览器规约共用的静态服务器。
 * 只分发调用方给出的 HTML 与 packages/web-components/dist 中的构建产物。
 */
import { createServer, type Server } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../dist");

export interface SsrFixtureServer {
  server: Server;
  url: string;
  close: () => Promise<void>;
}

/** 启动随机端口的静态 SSR fixture 服务器，避免测试之间争抢端口 */
export const startSsrServer = async (html: string): Promise<SsrFixtureServer> => {
  const server = createServer((request, response) => {
    if (request.url === "/") {
      response.setHeader("content-type", "text/html; charset=utf-8");
      response.end(html);
      return;
    }
    const file = path.join(dist, (request.url ?? "").replace(/^\/+/, ""));
    readFile(file)
      .then((content) => {
        response.setHeader(
          "content-type",
          file.endsWith(".css") ? "text/css; charset=utf-8" : "text/javascript; charset=utf-8",
        );
        response.end(content);
      })
      .catch(() => {
        response.statusCode = 404;
        response.end();
      });
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  const port = typeof address === "object" && address ? address.port : 0;
  return {
    server,
    url: `http://127.0.0.1:${port}/`,
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  };
};

/**
 * Registry 验证用的最小消费方模板。
 * 它不是 init 产品能力，只提供 Vite+React+Tailwind 环境，用来验证 matt-ui CLI 的 add 行为。
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const PACKAGE_JSON = {
  name: "matt-ui-registry-consumer",
  private: true,
  type: "module",
  scripts: {
    build: "vite build",
    typecheck: "tsc --noEmit",
  },
  dependencies: {
    react: "19.3.1",
    "react-dom": "19.3.1",
  },
  devDependencies: {
    "@tailwindcss/postcss": "4.3.5",
    "@types/react": "19.3.0",
    "@types/react-dom": "19.3.0",
    tailwindcss: "4.3.5",
    typescript: "7.0.2",
    vite: "8.3.8",
  },
};

const TSCONFIG = {
  compilerOptions: {
    target: "es2022",
    module: "esnext",
    moduleResolution: "bundler",
    lib: ["es2022", "dom", "dom.iterable"],
    types: ["vite/client"],
    jsx: "react-jsx",
    strict: true,
    skipLibCheck: true,
    noEmit: true,
    paths: { "@/*": ["./src/*"] },
  },
  include: ["src"],
};

/** 标准主题变量：Registry 只补充 matt-ui 独有的 signal/status/motion token。 */
const BASE_CSS = `@import "tailwindcss";

@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-popover: var(--popover);
  --color-popover-foreground: var(--popover-foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-secondary: var(--secondary);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
  --color-destructive: var(--destructive);
  --color-destructive-foreground: var(--destructive-foreground);
  --color-border: var(--border);
  --color-input: var(--input);
  --color-ring: var(--ring);
}

@layer base {
  :root {
    --background: #f2f3f7;
    --foreground: #131418;
    --card: #ffffff;
    --card-foreground: #131418;
    --popover: #ffffff;
    --popover-foreground: #131418;
    --primary: #7a5ee4;
    --primary-foreground: #ffffff;
    --secondary: #eeeff4;
    --secondary-foreground: #131418;
    --muted: #eeeff4;
    --muted-foreground: #525560;
    --accent: #e6e8f0;
    --accent-foreground: #131418;
    --destructive: #b91c1c;
    --destructive-foreground: #ffffff;
    --border: rgba(19, 20, 24, 0.065);
    --input: rgba(19, 20, 24, 0.46);
    --ring: #7a5ee4;
  }

  .dark {
    --background: #111216;
    --foreground: #f5f6fa;
    --card: #17181d;
    --card-foreground: #f5f6fa;
    --popover: #17181d;
    --popover-foreground: #f5f6fa;
    --primary: #8f78e8;
    --primary-foreground: #111216;
    --secondary: #22242b;
    --secondary-foreground: #f5f6fa;
    --muted: #22242b;
    --muted-foreground: #a7abb8;
    --accent: #2a2d36;
    --accent-foreground: #f5f6fa;
    --destructive: #ef4444;
    --destructive-foreground: #111216;
    --border: rgba(255, 255, 255, 0.1);
    --input: rgba(255, 255, 255, 0.35);
    --ring: #8f78e8;
  }
}
`;

const MAIN_TSX = `import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
`;

const INDEX_HTML = `<div id="root"></div><script type="module" src="/src/main.tsx"></script>`;

const POSTCSS_CONFIG = `export default { plugins: { "@tailwindcss/postcss": {} } };\n`;

const files = () => [
  ["package.json", `${JSON.stringify(PACKAGE_JSON, null, 2)}\n`],
  ["tsconfig.json", `${JSON.stringify(TSCONFIG, null, 2)}\n`],
  ["index.html", INDEX_HTML],
  ["postcss.config.mjs", POSTCSS_CONFIG],
  ["src/index.css", BASE_CSS],
  ["src/main.tsx", MAIN_TSX],
];

/** 在临时目录写入消费方模板。 */
export const writeConsumerTemplate = (app) => {
  mkdirSync(join(app, "src"), { recursive: true });
  for (const [path, content] of files()) {
    writeFileSync(join(app, path), content);
  }
};

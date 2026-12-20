/**
 * CodeSnippetDeck 示例数据：组件不内置任何代码模板或参数，这里的数据只服务于展示站示例。
 */
export const SNIPPETS = [
  {
    language: "curl",
    label: "cURL",
    code: "curl {{baseUrl}}/v1/projects?limit={{limit}}",
  },
  {
    language: "ts",
    label: "TypeScript",
    code: 'await fetch("{{baseUrl}}/v1/projects?limit={{limit}}");',
  },
  {
    language: "python",
    label: "Python",
    code: 'requests.get("{{baseUrl}}/v1/projects", params={"limit": {{limit}}})',
  },
];

export const PARAMETERS = [
  {
    name: "baseUrl",
    label: "Base URL",
    defaultValue: "https://api.tidewater.dev",
    placeholder: "https://api.example.com",
    options: ["https://api.tidewater.dev", "https://staging.tidewater.dev"],
  },
  {
    name: "limit",
    label: "Limit",
    defaultValue: "25",
    placeholder: "10 - 100",
    options: ["10", "25", "50", "100"],
  },
];

export const INSTALL_SNIPPETS = [
  {
    language: "pnpm",
    label: "pnpm",
    code: "pnpm dlx @matt-ui/cli add huangshh310/UI/{{component}}",
  },
  {
    language: "npm",
    label: "npm",
    code: "npx @matt-ui/cli add huangshh310/UI/{{component}}",
  },
  {
    language: "bun",
    label: "bun",
    code: "bunx @matt-ui/cli add huangshh310/UI/{{component}}",
  },
];

export const THEME_SNIPPETS = [
  {
    language: "css",
    label: "CSS",
    filename: "theme.css",
    code: [":root {", "  --ui-signal: {{accent}};", "  --ui-radius-card: {{radius}};", "}"].join(
      "\n",
    ),
  },
  {
    language: "ts",
    label: "TypeScript",
    filename: "tokens.ts",
    code: [
      "export const brandTheme = {",
      '  signal: "{{accent}}",',
      '  cardRadius: "{{radius}}",',
      "} as const;",
    ].join("\n"),
  },
];

export const THEME_PARAMETERS = [
  {
    name: "accent",
    label: "信号色 Accent",
    defaultValue: "#7a5ee4",
    options: ["#7a5ee4", "#6547d4", "#059669", "#ea580c"],
  },
  {
    name: "radius",
    label: "卡片圆角 Radius",
    defaultValue: "20px",
    options: ["12px", "16px", "20px", "28px"],
  },
];

export const AI_SNIPPETS = [
  {
    language: "curl",
    label: "cURL",
    filename: "responses.sh",
    code: [
      "curl https://api.matt-ui.dev/v1/responses \\",
      '  -H "Authorization: Bearer $API_KEY" \\',
      '  -H "Content-Type: application/json" \\',
      "  -d '{",
      '    "model": "{{model}}",',
      '    "temperature": {{temperature}},',
      '    "input": "设计一个柔和的卡片动效"',
      "  }'",
    ].join("\n"),
  },
  {
    language: "ts",
    label: "TypeScript",
    filename: "responses.ts",
    code: [
      'import { createClient } from "@matt-ui/sdk";',
      "",
      "const client = createClient({ apiKey: process.env.API_KEY });",
      "const res = await client.responses.create({",
      '  model: "{{model}}",',
      "  temperature: {{temperature}},",
      '  input: "设计一个柔和的卡片动效",',
      "});",
    ].join("\n"),
  },
  {
    language: "python",
    label: "Python",
    filename: "responses.py",
    code: [
      "from matt_sdk import Client",
      "",
      "client = Client()",
      "res = client.responses.create(",
      '    model="{{model}}",',
      "    temperature={{temperature}},",
      '    input="设计一个柔和的卡片动效",',
      ")",
    ].join("\n"),
  },
];

export const AI_PARAMETERS = [
  {
    name: "model",
    label: "模型 Model",
    defaultValue: "matt-pro",
    options: ["matt-pro", "matt-balanced", "matt-mini"],
  },
  {
    name: "temperature",
    label: "温度 Temperature",
    defaultValue: "0.7",
    options: ["0.2", "0.7", "1.0"],
  },
];

export const SHORT_SNIPPETS = [
  { language: "curl", label: "cURL", code: "curl -s https://api.matt-ui.dev/v1/{{resource}}" },
  { language: "ts", label: "TS", code: 'await sdk.get("/v1/{{resource}}");' },
];

export const STATIC_SNIPPETS = [
  { language: "pnpm", label: "pnpm", code: "pnpm dlx @matt-ui/cli add huangshh310/UI/button" },
  { language: "npm", label: "npm", code: "npx @matt-ui/cli add huangshh310/UI/button" },
];

export const SHARED_PARAMS = [{ name: "resource", label: "资源路径", defaultValue: "components" }];

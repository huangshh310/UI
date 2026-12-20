import {
  StepperChoices,
  StepperField,
  StepperInput,
  StepperReview,
  StepperTags,
  type StepperChoiceOption,
  type StepperStepConfig,
} from "@matt-ui/motion";

export interface WorkspaceFormValues {
  name: string;
  slug: string;
  members: string[];
  plan: string;
}

export const INITIAL_FORM_VALUES: WorkspaceFormValues = {
  name: "星澜推理实验室",
  slug: "stellar-ai",
  members: ["lin@stellar.dev", "chen@stellar.dev"],
  plan: "pro",
};

const PLAN_OPTIONS: StepperChoiceOption[] = [
  {
    value: "starter",
    title: "基础版",
    aside: "$0 / 月",
    description: "适合个人原型验证，含每月 10 万次调用。",
  },
  {
    value: "pro",
    title: "专业版",
    aside: "$49 / 月",
    badge: "推荐",
    description: "面向研发团队，含高并发路由与团队权限管理。",
  },
  {
    value: "enterprise",
    title: "企业版",
    aside: "定制报价",
    description: "私有化部署、独立配额保障与专属 SLA 支持。",
  },
];

const PLAN_LABEL: Record<string, string> = {
  starter: "基础版（$0 / 月）",
  pro: "专业版（$49 / 月）",
  enterprise: "企业版（定制报价）",
};

export const WORKSPACE_STEPS: StepperStepConfig<WorkspaceFormValues>[] = [
  {
    id: "workspace",
    title: "工作区",
    heading: "创建项目工作区",
    description: "设置工作区展示名称与专属访问域名。",
    validate: (v) => {
      const errs: Record<string, string> = {};
      if (!v.name.trim()) errs.name = "请输入工作区名称";
      if (!/^[a-z0-9-]+$/.test(v.slug)) errs.slug = "域名标识仅支持小写字母、数字和连字符";
      return Object.keys(errs).length > 0 ? errs : undefined;
    },
    render: ({ values, setValues, errors }) => (
      <div className="grid gap-3">
        <StepperField name="name" label="工作区名称" error={errors.name}>
          <StepperInput
            value={values.name}
            onChange={(e) => setValues({ name: e.target.value })}
            placeholder="例如：星澜推理实验室"
          />
        </StepperField>
        <StepperField name="slug" label="访问地址" error={errors.slug}>
          <StepperInput
            prefix="matt.ai/"
            value={values.slug}
            onChange={(e) => setValues({ slug: e.target.value })}
            placeholder="stellar-ai"
          />
        </StepperField>
      </div>
    ),
  },
  {
    id: "team",
    title: "成员",
    heading: "邀请协作成员",
    description: "按回车添加成员邮箱，稍后仍可在设置中调整。",
    render: ({ values, setValues }) => (
      <StepperField name="members" label="成员邮箱" optional hint="支持同时邀请多位研发与运维成员">
        <StepperTags
          value={values.members}
          onChange={(members) => setValues({ members })}
          validate={(item) => (item.includes("@") ? null : "请输入有效邮箱地址")}
          placeholder="输入邮箱后按回车添加"
          labels={{ input: "添加成员邮箱" }}
        />
      </StepperField>
    ),
  },
  {
    id: "plan",
    title: "方案",
    heading: "选择计费方案",
    description: "按团队调用规模选择起步配额，随时可无缝升级。",
    render: ({ values, setValues }) => (
      <StepperChoices
        label="计费方案"
        value={values.plan}
        onChange={(plan) => setValues({ plan })}
        options={PLAN_OPTIONS}
      />
    ),
  },
  {
    id: "review",
    title: "确认",
    heading: "核对配置并创建",
    description: "确认以下工作区信息无误后提交。",
    render: ({ values, goTo }) => (
      <StepperReview
        onEdit={goTo}
        rows={[
          { label: "工作区名称", value: values.name, step: 0 },
          { label: "访问地址", value: `matt.ai/${values.slug}`, step: 0 },
          {
            label: "受邀成员",
            value: values.members.length > 0 ? `${values.members.length} 位成员` : "暂未添加",
            step: 1,
          },
          { label: "所选方案", value: PLAN_LABEL[values.plan] ?? values.plan, step: 2 },
        ]}
      />
    ),
  },
];

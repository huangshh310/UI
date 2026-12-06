/** 已声明共享内核但文档尚未登记时的显式空态；绝不回退展示 React 内容。 */
export const MissingFrameworkCard = ({ title }: { title: string }) => (
  <section className="rounded-3xl bg-(--site-surface) p-6 shadow-xs">
    <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
    <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
      该框架入口已有共享内核，但框架文档数据尚未登记。为避免把 React API 误展示为跨框架
      API，本节暂时留空。
    </p>
  </section>
);

import type { ReactNode } from "react";

const LegalSection = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="grid gap-x-16 gap-y-3 border-t border-foreground/25 py-9 lg:grid-cols-[1fr_2fr]">
    <h2 className="site-h3">{title}</h2>
    <div className="max-w-[68ch] space-y-4 [&_a]:underline [&_a]:underline-offset-4 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">{children}</div>
  </section>
);

export default LegalSection;

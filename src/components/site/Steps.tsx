export interface Step { title: string; text: string }

/** Ordered steps as a ruled list; the title sits beside it on wide screens. */
const Steps = ({ id, heading, steps }: { id?: string; heading: string; steps: Step[] }) => (
  <section id={id} className="site-largeur site-section grid gap-x-24 gap-y-9 lg:grid-cols-2">
    <h2 className="site-h2">{heading}</h2>
    <ol className="border-b border-foreground/25">
      {steps.map((s) => (
        <li key={s.title} className="grid gap-x-10 gap-y-1 border-t border-foreground/25 py-6 sm:grid-cols-2">
          <h3 className="site-h3">{s.title}</h3>
          <p>{s.text}</p>
        </li>
      ))}
    </ol>
  </section>
);

export default Steps;

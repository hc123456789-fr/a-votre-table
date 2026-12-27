import { Titre } from "./Mots";

export interface Step { title: string; text: string }

/** Ordered steps along a line that draws itself while scrolling: vertical on phones, horizontal on wide screens. */
const Steps = ({ id, heading, steps }: { id?: string; heading: string; steps: Step[] }) => (
  <section id={id} className="site-largeur site-section">
    <Titre className="max-w-[20ch]">{heading}</Titre>
    <ol className={`etapes mt-12 lg:mt-16 ${steps.length === 4 ? "etapes-4" : "etapes-3"}`}>
      {steps.map((s, i) => (
        <li key={s.title}>
          <span className="etape-numero" aria-hidden="true">{i + 1}</span>
          <div>
            <h3 className="site-h3">{s.title}</h3>
            <p className="mt-2 max-w-[34ch]">{s.text}</p>
          </div>
        </li>
      ))}
    </ol>
  </section>
);

export default Steps;

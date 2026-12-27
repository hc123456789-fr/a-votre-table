import type { CSSProperties } from "react";
import Steps, { type Step } from "@/components/site/Steps";
import { useMouvement } from "@/components/site/mouvement";
import brigade from "@/assets/site/brigade.jpg";
import chezSoi from "@/assets/site/chez-soi.jpg";
import commis from "@/assets/site/commis.jpg";
import dressage from "@/assets/site/dressage.jpg";
import renfort from "@/assets/site/renfort.jpg";
import table from "@/assets/site/table.jpg";

const DEMANDE = ["Un dîner d’anniversaire", "Samedi soir, à Paris", "8 personnes", "Une allergie aux noix"];
/** Small plates around the big one: photo, and the part of it to show. */
const ASSIETTES = [
  { src: dressage, at: "30% 78%", zoom: 1.5 },
  { src: commis, at: "50% 30%", zoom: 1.5 },
  { src: chezSoi, at: "48% 100%", zoom: 2.2 },
  { src: renfort, at: "62% 18%", zoom: 1.7 },
  { src: brigade, at: "92% 40%", zoom: 1.2 },
];
/** Share of the scroll where each text is on screen. */
const MOMENTS = [[-1, 0.27], [0.29, 0.54], [0.56, 0.735], [0.85, 2]];

const vars = (v: Record<string, string | number>) => v as CSSProperties;

/**
 * Pinned scene told by the scroll: the request is written on an empty plate, plates gather around it,
 * one is kept, and it opens onto the table. Without motion, the same steps are shown as a list.
 */
const Recit = ({ heading, steps }: { heading: string; steps: [Step, Step, Step, Step] }) => {
  const mouvement = useMouvement();
  if (!mouvement) return <Steps heading={heading} steps={steps} />;
  return (
    <section data-epingle className="recit fond-pourpre" aria-label={heading}>
      <div className="recit-scene">
        <div className="recit-assiette" aria-hidden="true">
          <svg viewBox="0 0 100 100" className="recit-anneau"><circle cx="50" cy="50" r="49" pathLength="1" /></svg>
          <div className="recit-fond">
            <ul>
              {DEMANDE.map((ligne, i) => <li key={ligne} style={vars({ "--i": i })}>{ligne}</li>)}
            </ul>
          </div>
          {ASSIETTES.map((a, i) => (
            <div key={a.src} className="recit-petite" style={vars({ "--i": i })}>
              <div><img src={a.src} alt="" style={{ objectPosition: a.at, transform: `scale(${a.zoom})`, transformOrigin: a.at }} /></div>
            </div>
          ))}
        </div>
        <div className="recit-table" aria-hidden="true"><img src={table} alt="" /></div>
        <div className="site-largeur recit-textes">
          <h2 className="recit-titre">{heading}</h2>
          <ol>
            {steps.map((s, i) => (
              <li key={s.title} style={vars({ "--a": MOMENTS[i][0], "--b": MOMENTS[i][1] })}>
                <h3 className="site-h2">{s.title}</h3>
                <p className="site-texte mt-4">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};

export default Recit;

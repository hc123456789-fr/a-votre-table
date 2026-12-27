import { Fragment, type CSSProperties } from "react";

const index = (i: number) => ({ "--i": i }) as CSSProperties;

/** Text cut into words, so that CSS can animate them one after the other. Reads as plain text. */
const Mots = ({ children, from = 0 }: { children: string; from?: number }) => (
  <>
    {children.split(" ").map((mot, i) => (
      <Fragment key={i}>
        {i > 0 && " "}
        <span className="mot"><span style={index(from + i)}>{mot}</span></span>
      </Fragment>
    ))}
  </>
);

/** Section title whose words rise when it comes into view. */
export const Titre = ({ children, className = "" }: { children: string; className?: string }) => (
  <h2 className={`site-h2 titre ${className}`}><Mots>{children}</Mots></h2>
);

/** Statement that lights up word by word while the visitor scrolls. */
export const Phrase = ({ children, className = "" }: { children: string; className?: string }) => (
  <p data-long className={`phrase ${className}`} style={{ "--n": children.split(" ").length } as CSSProperties}><Mots>{children}</Mots></p>
);

export default Mots;

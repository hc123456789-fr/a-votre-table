import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

type Tone = "pourpre" | "creme" | "contour";

interface LinkCta { to: string; onClick?: () => void; tone?: Tone; small?: boolean; className?: string; children: ReactNode }

// Full class names, so that Tailwind keeps them in the build.
const TONES: Record<Tone, string> = { pourpre: "cta-pourpre", creme: "cta-creme", contour: "cta-contour" };
const classes = (tone: Tone, small?: boolean, className = "") => `cta ${TONES[tone]} ${small ? "cta-petit" : ""} ${className}`;

/** Label plus a round "plate" that grows to cover the whole button on hover. */
const Content = ({ children }: { children: ReactNode }) => (
  <>
    <span className="cta-texte">{children}</span>
    <span className="cta-assiette" aria-hidden="true">
      <span className="cta-fleches"><ArrowRight /><ArrowRight /></span>
    </span>
  </>
);

const Cta = ({ to, onClick, tone = "pourpre", small, className, children }: LinkCta) => (
  <Link to={to} onClick={onClick} className={classes(tone, small, className)}><Content>{children}</Content></Link>
);

export const CtaButton = ({ tone = "pourpre", className, children, ...props }: { tone?: Tone } & ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button {...props} className={classes(tone, false, className)}><Content>{children}</Content></button>
);

export default Cta;

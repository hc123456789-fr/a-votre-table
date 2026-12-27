import type { CSSProperties, ReactNode } from "react";
import Mots from "@/components/site/Mots";

interface PageHeroProps {
  /** One entry per line when the line breaks matter. */
  title: string | string[];
  text: string;
  image: string;
  alt: string;
  /** Photo framing (object-position) on wide screens, then on phones and tablets. */
  framing?: [string, string];
  /** Wide screens: "releve" lifts the photo over its black foot, "droite" keeps the subject beside the text. */
  placement?: "releve" | "droite";
  children: ReactNode;
}

const PLACEMENTS = { releve: "hero-releve", droite: "hero-droite" };

/** Full-height opening: the photo fills the screen and the header sits on top. */
const PageHero = ({ title, text, image, alt, framing = ["50% 50%", "50% 50%"], placement, children }: PageHeroProps) => (
  <section className="hero" style={{ "--cadrage": framing[0], "--cadrage-mobile": framing[1] } as CSSProperties}>
    <div className={`hero-photo ${placement ? PLACEMENTS[placement] : ""}`}>
      <img src={image} alt={alt} fetchPriority="high" />
    </div>
    <div className="site-largeur relative pb-20 pt-72 md:pb-24">
      <div className="flex flex-col items-start gap-6 md:max-w-[640px] lg:max-w-[600px]">
        <h1 className="site-h1 titre-ouverture">
          {Array.isArray(title)
            ? title.map((ligne, i) => <span key={ligne} className="block whitespace-nowrap"><Mots from={i * 3}>{ligne}</Mots>{" "}</span>)
            : <Mots>{title}</Mots>}
        </h1>
        <p className="entree entree-2 max-w-[36ch] text-xl leading-normal">{text}</p>
        <div className="entree entree-3 mt-2 flex flex-wrap items-center gap-x-7 gap-y-3">{children}</div>
      </div>
    </div>
  </section>
);

export default PageHero;

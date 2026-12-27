import type { ReactNode } from "react";
import Mots from "@/components/site/Mots";

interface PageHeroProps {
  /** One entry per line when the line breaks matter. */
  title: string | string[];
  text: string;
  image: string;
  alt: string;
  imagePosition?: string;
  children: ReactNode;
}

/** Full-height opening: the gradient fades into the photo, and the header sits on top. */
const PageHero = ({ title, text, image, alt, imagePosition = "50% 50%", children }: PageHeroProps) => (
  <section className="fond-pourpre lueur-vivante lg:flex lg:min-h-[min(100svh,860px)] lg:items-center">
    <div className="hero-photo">
      <img src={image} alt={alt} fetchPriority="high" style={{ objectPosition: imagePosition }} />
    </div>
    <div className="site-largeur relative -mt-16 pb-24 md:-mt-24 md:pb-28 lg:mt-0 lg:pb-32 lg:pt-32">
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

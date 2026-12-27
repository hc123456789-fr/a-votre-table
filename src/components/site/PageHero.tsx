import type { ReactNode } from "react";

interface PageHeroProps {
  title: ReactNode;
  text: string;
  image: string;
  alt: string;
  imagePosition?: string;
  children: ReactNode;
}

/** Gradient panel whose colour fades into the photo. */
const PageHero = ({ title, text, image, alt, imagePosition = "50% 50%", children }: PageHeroProps) => (
  <section className="fond-pourpre relative overflow-hidden">
    <div className="relative h-[300px] sm:h-[380px] lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-[58%]">
      <img
        src={image}
        alt={alt}
        fetchPriority="high"
        style={{ objectPosition: imagePosition }}
        className="h-full w-full object-cover [mask-image:linear-gradient(to_bottom,#000_55%,transparent)] lg:[mask-image:linear-gradient(to_right,transparent,#000_42%)]"
      />
    </div>
    <div className="site-largeur relative flex flex-col justify-center pb-14 pt-2 lg:min-h-[620px] lg:py-20">
      <div className="flex flex-col items-start gap-6 lg:max-w-[540px]">
        <h1 className="site-h1">{title}</h1>
        <p className="max-w-[36ch] text-xl leading-normal">{text}</p>
        <div className="flex flex-wrap items-center gap-x-7 gap-y-3">{children}</div>
      </div>
    </div>
  </section>
);

export default PageHero;

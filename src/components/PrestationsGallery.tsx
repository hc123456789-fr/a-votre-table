import { useScrollFadeIn } from "@/hooks/useScrollFadeIn";
import prestation1 from "@/assets/brigade-dressage.jpg.asset.json";
import prestation2 from "@/assets/prestation-2.jpg.asset.json";
import prestation3 from "@/assets/chef-sachimi.jpg.asset.json";

const images = [
  { src: prestation1.url, alt: "Brigade de chefs dressant des assiettes au passe", position: "object-[center_60%]" },
  { src: prestation2.url, alt: "Table gastronomique dressée dans un salon privé, bougies et lampe allumées", position: "object-[center_70%]" },
  { src: prestation3.url, alt: "Chef préparant des pièces de saumon sur un plan de travail, fenêtre ouverte sur la végétation", position: "object-center" },
];

const PrestationsGallery = () => {
  const { ref, style, isVisible } = useScrollFadeIn();

  return (
    <section id="prestations" className="py-20 lg:py-28 bg-secondary">
      <div ref={ref} style={style} className="container mx-auto px-6 lg:px-12">
        <p className="text-sm font-semibold text-accent uppercase tracking-widest text-center mb-3">
          En images
        </p>
        <h2 className="text-3xl lg:text-4xl font-serif font-bold text-center text-foreground tracking-tight">
          Nos prestations
        </h2>
        <p className="mt-4 text-center text-muted-foreground max-w-xl mx-auto">
          Découvrez quelques moments capturés lors de nos événements à domicile.
        </p>

        <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-6">
          {images.map((img, index) => (
            <div
              key={index}
              className={`rounded-2xl overflow-hidden shadow-card hover:shadow-elevated transition-all duration-500 hover:-translate-y-2 img-zoom ${isVisible ? 'animate-fade-in-up' : 'opacity-0 translate-y-8'}`}
              style={{ animationDelay: `${index * 180}ms`, animationFillMode: 'both' }}
            >
              <img
                src={img.src}
                alt={img.alt}
                                    className={`w-full h-72 md:h-[26rem] object-cover ${img.position}`}
                loading="lazy"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PrestationsGallery;

interface CadreProps { src: string; alt: string; ratio: string; position?: string; className?: string }

/** Rounded photo frame; the photo drifts slightly inside it while scrolling. */
const Cadre = ({ src, alt, ratio, position = "50% 50%", className = "" }: CadreProps) => (
  <div className={`cadre ${ratio} ${className}`}>
    <img src={src} alt={alt} loading="lazy" style={{ objectPosition: position }} />
  </div>
);

export default Cadre;

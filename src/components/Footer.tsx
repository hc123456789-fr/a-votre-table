import { Link } from "react-router-dom";

const COLUMNS = [
  { title: "Nos services", links: [["Particuliers", "/#particuliers"], ["Entreprises", "/entreprises"], ["Extras", "/extras"]] },
  { title: "Nous rejoindre", links: [["Je suis chef ou traiteur", "/contact?sujet=chef"], ["Je cherche des missions", "/contact?sujet=extra"]] },
  { title: "Infos", links: [["Comment ça marche", "/comment-ca-marche"], ["Questions fréquentes", "/faq"], ["À propos", "/a-propos"], ["Contact", "/contact"]] },
] as const;

const Footer = () => (
  <footer className="fond-pourpre">
    <div className="site-largeur pb-8 pt-16">
      <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="font-serif text-3xl font-medium">À Votre Table</p>
          <p className="mt-3 font-serif text-lg italic">La maison sait recevoir.</p>
          <p className="mt-3">Paris et Île-de-France</p>
        </div>
        {COLUMNS.map((c) => (
          <div key={c.title}>
            <p className="font-semibold">{c.title}</p>
            <ul className="mt-2">
              {c.links.map(([label, to]) => (
                <li key={to}><Link to={to} className="inline-block py-2 hover:underline hover:underline-offset-4">{label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="mt-12 flex flex-wrap items-center gap-x-7 gap-y-1 border-t border-background/30 pt-4 text-[0.9375rem]">
        <span className="py-2">© {new Date().getFullYear()} À Votre Table</span>
        <Link to="/mentions-legales" className="py-2 hover:underline">Mentions légales</Link>
        <Link to="/confidentialite" className="py-2 hover:underline">Confidentialité</Link>
        <Link to="/auth/login" className="py-2 hover:underline">Administration</Link>
      </div>
    </div>
  </footer>
);

export default Footer;

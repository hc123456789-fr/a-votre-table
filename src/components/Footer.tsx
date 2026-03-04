import { Link } from "react-router-dom";
import logo from "@/assets/logo-avt.png";

const Footer = () => {
  return (
    <footer className="bg-primary text-primary-foreground py-16 lg:py-20">
      <div className="container mx-auto px-6 lg:px-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <img src={logo} alt="À Votre Table" className="h-8 w-8 brightness-200" />
              <span className="font-serif text-lg font-bold">À Votre Table</span>
            </div>
            <p className="text-sm text-primary-foreground/60 font-light">
              Un chef, chez vous. Profitez pleinement.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider mb-4 text-accent">Particuliers</h4>
            <ul className="space-y-2.5">
              {[
                { label: "Trouver un chef", to: "/chefs" },
                { label: "Comment ça marche", to: "/#comment-ca-marche" },
                { label: "FAQ", to: "/faq" },
              ].map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="text-sm text-primary-foreground/60 hover:text-primary-foreground transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider mb-4 text-accent">Professionnels</h4>
            <ul className="space-y-2.5">
              {[
                { label: "Devenir chef partenaire", to: "/auth/signup" },
                { label: "Trouver des extras", to: "/extras-jobs" },
                { label: "Publier une annonce", to: "/extras-jobs/post" },
              ].map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="text-sm text-primary-foreground/60 hover:text-primary-foreground transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider mb-4 text-accent">Contact & Légal</h4>
            <ul className="space-y-2.5">
              {[
                { label: "À propos", to: "/about" },
                { label: "Contact", to: "/contact" },
                { label: "Mentions légales", to: "/mentions-legales" },
                { label: "CGU / CGV", to: "/cgu" },
                { label: "Confidentialité", to: "/confidentialite" },
              ].map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="text-sm text-primary-foreground/60 hover:text-primary-foreground transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-primary-foreground/10 text-center">
          <p className="text-xs text-primary-foreground/40">
            © 2025 À Votre Table. Tous droits réservés.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

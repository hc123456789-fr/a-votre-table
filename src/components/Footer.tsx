import logo from "@/assets/logo-avt.png";

const Footer = () => {
  return (
    <footer className="bg-primary text-primary-foreground py-16 lg:py-20">
      <div className="container mx-auto px-6 lg:px-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <img src={logo} alt="À Votre Table" className="h-8 w-8 invert" />
              <span className="font-serif text-lg font-semibold">À Votre Table</span>
            </div>
            <p className="text-sm text-primary-foreground/60 font-light">
              Un chef, chez vous.
            </p>
          </div>

          {/* Particuliers */}
          <div>
            <h4 className="text-sm font-medium uppercase tracking-wider mb-4">Particuliers</h4>
            <ul className="space-y-2.5">
              {["Trouver un chef", "Comment ça marche", "Tarifs", "FAQ"].map((link) => (
                <li key={link}>
                  <a href="#" className="text-sm text-primary-foreground/60 hover:text-primary-foreground transition-colors">
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Professionnels */}
          <div>
            <h4 className="text-sm font-medium uppercase tracking-wider mb-4">Professionnels</h4>
            <ul className="space-y-2.5">
              {["Devenir chef partenaire", "Trouver des extras", "Publier une annonce"].map((link) => (
                <li key={link}>
                  <a href="#" className="text-sm text-primary-foreground/60 hover:text-primary-foreground transition-colors">
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-sm font-medium uppercase tracking-wider mb-4">Contact & Légal</h4>
            <ul className="space-y-2.5">
              {["À propos", "Contact", "Mentions légales", "CGU / CGV", "Confidentialité"].map((link) => (
                <li key={link}>
                  <a href="#" className="text-sm text-primary-foreground/60 hover:text-primary-foreground transition-colors">
                    {link}
                  </a>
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

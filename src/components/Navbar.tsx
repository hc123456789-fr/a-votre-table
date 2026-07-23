import { useState } from "react";
import { Menu, X, LogOut, User, Home, Search } from "lucide-react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import NotificationBell from "@/components/NotificationBell";
import logo from "@/assets/logo-avt.png";

type NavItem = { label: string; to: string };

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { user, profile, roles, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthPage = location.pathname.startsWith("/auth");

  const getDashboardPath = () => {
    if (roles.includes("admin")) return "/admin";
    if (roles.includes("chef")) return "/dashboard/chef";
    if (roles.includes("extra")) return "/dashboard/extra";
    return "/dashboard/client";
  };

  const publicNav: NavItem[] = [
    { label: "Nos Chefs", to: "/chefs" },
    { label: "Missions Extra", to: "/extras-jobs" },
    { label: "Comment ça marche", to: "/comment-ca-marche" },
    { label: "FAQ", to: "/faq" },
    { label: "Contact", to: "/contact" },
  ];

  // Role-scoped nav (existing routes only, no duplicate labels for same view)
  const getRoleNav = (): NavItem[] => {
    if (roles.includes("admin")) {
      return [
        { label: "Administration", to: "/admin" },
        { label: "Nos Chefs", to: "/chefs" },
        { label: "Missions Extra", to: "/extras-jobs" },
      ];
    }
    if (roles.includes("chef")) {
      return [
        { label: "Publier une mission", to: "/extras-jobs/post" },
        { label: "Missions Extra", to: "/extras-jobs" },
        { label: "Contact", to: "/contact" },
      ];
    }
    if (roles.includes("extra")) {
      return [
        { label: "Missions Extra", to: "/extras-jobs" },
        { label: "Nos Chefs", to: "/chefs" },
        { label: "Contact", to: "/contact" },
      ];
    }
    return [
      { label: "Nos Chefs", to: "/chefs" },
      { label: "Comment ça marche", to: "/comment-ca-marche" },
      { label: "Contact", to: "/contact" },
    ];
  };

  const navItems: NavItem[] = user ? getRoleNav() : publicNav;

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
    setIsOpen(false);
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-border/40 shadow-sm">
      <div className="container mx-auto px-6 lg:px-12">
        <div className="flex items-center justify-between h-16 lg:h-18">
          <Link to="/" className="group flex items-center gap-2.5 hover:opacity-90 transition-opacity">
            <div className="relative flex items-center">
              <img src={logo} alt="À Votre Table" className="h-11 w-11 transition-transform duration-300 group-hover:scale-105" />
              {isAuthPage && (
                <Home
                  size={16}
                  className="absolute -left-1 -top-1 opacity-0 -translate-x-2 translate-y-2 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0 group-hover:translate-y-0 text-accent"
                />
              )}
            </div>
            <span className="font-serif text-lg font-bold tracking-tight text-foreground">
              À Votre Table
            </span>
          </Link>

          <div className="hidden lg:flex items-center gap-7">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors nav-link-underline py-1"
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="hidden lg:flex items-center gap-3">
            {user ? (
              <>
                <NotificationBell />
                <Link
                  to={getDashboardPath()}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-foreground hover:bg-muted rounded-lg transition-colors"
                >
                  <User size={16} />
                  {profile?.full_name || "Mon espace"}
                </Link>
                <button
                  onClick={handleSignOut}
                  aria-label="Se déconnecter"
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground rounded-lg transition-colors"
                >
                  <LogOut size={16} />
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/chefs"
                  className="btn-brand-olive inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold"
                >
                  <Search size={14} />
                  Trouver un chef
                </Link>
                <Link to="/auth/login" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors px-3 py-2">
                  Connexion
                </Link>
                <Link
                  to="/auth/signup"
                  className="inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold border border-border rounded-xl text-foreground hover:bg-muted transition-colors"
                >
                  Créer un compte
                </Link>
              </>
            )}
          </div>

          <button
            onClick={() => setIsOpen(!isOpen)}
            className="lg:hidden p-2 text-foreground"
            aria-label="Menu"
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {isOpen && (
          <div className="lg:hidden pb-6 border-t border-border animate-fade-in">
            <div className="flex flex-col gap-3 pt-4">
              {!user && (
                <Link
                  to="/chefs"
                  onClick={() => setIsOpen(false)}
                  className="btn-brand-olive inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold"
                >
                  <Search size={14} />
                  Trouver un chef
                </Link>
              )}
              {navItems.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setIsOpen(false)}
                  className="text-sm font-medium text-muted-foreground py-1"
                >
                  {item.label}
                </Link>
              ))}
              {user ? (
                <>
                  <Link to={getDashboardPath()} onClick={() => setIsOpen(false)} className="text-sm font-semibold text-foreground pt-2">
                    Mon espace
                  </Link>
                  <button onClick={handleSignOut} className="text-sm font-medium text-muted-foreground text-left">
                    Déconnexion
                  </button>
                </>
              ) : (
                <>
                  <Link to="/auth/login" onClick={() => setIsOpen(false)} className="text-sm font-medium text-muted-foreground pt-2">
                    Connexion
                  </Link>
                  <Link
                    to="/auth/signup"
                    onClick={() => setIsOpen(false)}
                    className="inline-flex items-center justify-center px-6 py-2.5 text-sm font-semibold border border-border rounded-xl text-foreground"
                  >
                    Créer un compte
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;

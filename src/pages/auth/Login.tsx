import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import logo from "@/assets/logo-avt.png";
import heroImage from "@/assets/hero-particulier-dressage.jpg";
import { ChefHat, User, Utensils } from "lucide-react";

type LoginRole = "client" | "chef" | "extra";

const roleOptions: { value: LoginRole; label: string; desc: string; icon: React.ReactNode }[] = [
  { value: "client", label: "Particulier", desc: "Réserver un chef à domicile", icon: <User size={20} /> },
  { value: "chef", label: "Chef", desc: "Gérer mes prestations", icon: <ChefHat size={20} /> },
  { value: "extra", label: "Extra", desc: "Trouver des missions", icon: <Utensils size={20} /> },
];

const dashboardByRole: Record<string, string> = {
  client: "/dashboard/client",
  chef: "/dashboard/chef",
  extra: "/dashboard/extra",
  admin: "/admin",
};

const Login = () => {
  const [selectedRole, setSelectedRole] = useState<LoginRole>("client");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);

    if (error) {
      toast({
        variant: "destructive",
        title: "Erreur de connexion",
        description: error.message === "Invalid login credentials"
          ? "Email ou mot de passe incorrect."
          : error.message === "Email not confirmed"
          ? "Veuillez confirmer votre email avant de vous connecter."
          : error.message,
      });
      return;
    }

    // Fetch user roles to determine redirect
    if (data.user) {
      const { data: roles } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", data.user.id);

      const userRoles = (roles || []).map((r: any) => r.role as string);

      // Admin always goes to admin dashboard
      if (userRoles.includes("admin")) {
        navigate("/admin");
        return;
      }

      // Check if user has the selected role
      if (userRoles.includes(selectedRole)) {
        navigate(dashboardByRole[selectedRole]);
        return;
      }

      // Fallback: redirect to first available role dashboard, or home
      if (userRoles.length > 0) {
        const firstRole = userRoles[0];
        toast({
          title: "Redirection",
          description: `Votre compte n'a pas le rôle "${selectedRole}". Redirection vers votre espace ${firstRole}.`,
        });
        navigate(dashboardByRole[firstRole] || "/");
        return;
      }
    }

    navigate("/");
  };

  return (
    <div className="min-h-screen flex">
      {/* Left — form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm space-y-8">
          <div className="text-center">
            <Link to="/" className="inline-flex items-center gap-2 mb-8">
              <img src={logo} alt="À Votre Table" className="h-10 w-10" />
              <span className="font-serif text-xl font-semibold text-foreground">À Votre Table</span>
            </Link>
            <h1 className="font-serif text-2xl font-semibold text-foreground">Connexion</h1>
            <p className="text-sm text-muted-foreground mt-2">Choisissez votre espace et connectez-vous</p>
          </div>

          {/* Role selector */}
          <div className="grid grid-cols-3 gap-2">
            {roleOptions.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setSelectedRole(opt.value)}
                className={`flex flex-col items-center gap-1.5 p-3 rounded-lg border transition-all ${
                  selectedRole === opt.value
                    ? "border-primary bg-primary/5 ring-1 ring-primary"
                    : "border-border hover:border-primary/40"
                }`}
              >
                <div className={`w-9 h-9 rounded-full flex items-center justify-center ${
                  selectedRole === opt.value ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                }`}>
                  {opt.icon}
                </div>
                <span className={`text-xs font-medium ${
                  selectedRole === opt.value ? "text-foreground" : "text-muted-foreground"
                }`}>{opt.label}</span>
              </button>
            ))}
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="votre@email.com"
                required
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Mot de passe</Label>
                <Link to="/auth/forgot-password" className="text-xs text-muted-foreground hover:text-foreground transition-colors">
                  Mot de passe oublié ?
                </Link>
              </div>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Connexion..." : `Se connecter en tant que ${roleOptions.find(r => r.value === selectedRole)?.label}`}
            </Button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-border" /></div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">Ou</span>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={async () => {
              localStorage.setItem("pending_role", selectedRole);
              const result = await lovable.auth.signInWithOAuth("google", {
                redirect_uri: window.location.origin,
              });
              if (result.error) {
                localStorage.removeItem("pending_role");
                toast({ variant: "destructive", title: "Erreur Google", description: result.error.message });
              }
            }}
          >
            <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
            Continuer avec Google
          </Button>

          <p className="text-center text-sm text-muted-foreground">
            Pas encore de compte ?{" "}
            <Link to="/auth/signup" className="text-foreground font-medium hover:underline">
              Créer un compte
            </Link>
          </p>
        </div>
      </div>

      {/* Right — photo */}
      <div className="hidden lg:block lg:w-1/2 relative overflow-hidden bg-primary">
        <img
          src={heroImage}
          alt="Chef dressant une assiette gastronomique en cuisine"
          className="absolute inset-0 w-full h-full object-cover animate-ken-burns"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to top, rgba(10, 6, 3, 0.65) 0%, rgba(10, 6, 3, 0.55) 50%, rgba(10, 6, 3, 0.6) 100%)",
          }}
          aria-hidden="true"
        />
        <div className="absolute inset-0 flex items-center justify-center p-12">
          <div className="text-center space-y-6 animate-fade-in animate-delay-200">
            <p className="text-primary-foreground/80 text-xs uppercase tracking-[0.3em] font-medium">
              À Votre Table
            </p>
            <h2 className="font-serif text-4xl font-semibold text-primary-foreground leading-tight">
              Bon retour<br />à votre table.
            </h2>
            <p className="text-primary-foreground/80 text-lg max-w-sm mx-auto">
              Vos chefs, vos réservations et vos messages vous attendent.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;

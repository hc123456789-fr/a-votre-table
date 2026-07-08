import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import logo from "@/assets/logo-avt.png";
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

          <p className="text-center text-sm text-muted-foreground">
            Pas encore de compte ?{" "}
            <Link to="/auth/signup" className="text-foreground font-medium hover:underline">
              Créer un compte
            </Link>
          </p>
        </div>
      </div>

      {/* Right — decorative */}
      <div className="hidden lg:block lg:w-1/2 bg-primary relative overflow-hidden">
        <div className="absolute inset-0 flex items-center justify-center p-12">
          <div className="text-center space-y-6">
            <h2 className="font-serif text-4xl font-semibold text-primary-foreground leading-tight">
              Un chef,<br />chez vous.
            </h2>
            <p className="text-primary-foreground/70 text-lg max-w-sm mx-auto">
              Transformez votre dîner en expérience inoubliable.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;

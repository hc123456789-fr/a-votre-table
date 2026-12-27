import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { fetchIsAdmin, useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import logo from "@/assets/logo-avt.png";

const MESSAGES: Record<string, string> = {
  "Invalid login credentials": "E-mail ou mot de passe incorrect.",
  "Email not confirmed": "Confirmez votre e-mail avant de vous connecter.",
};

/** Team access to the requests. There is no sign-up. */
const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const refuse = (description: string) => {
      setLoading(false);
      toast({ variant: "destructive", title: "Connexion impossible", description });
    };
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return refuse(MESSAGES[error.message] ?? error.message);
    if (!(await fetchIsAdmin(data.user.id))) {
      await supabase.auth.signOut();
      return refuse("Ce compte n’a pas accès à l’administration.");
    }
    navigate("/admin", { replace: true });
  };

  if (isAdmin) return <Navigate to="/admin" replace />;

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6 py-12">
      <div className="w-full max-w-sm space-y-8">
        <div className="text-center">
          <Link to="/" className="mb-8 inline-flex items-center gap-2">
            <img src={logo} alt="" className="h-10 w-10" />
            <span className="font-serif text-xl font-semibold text-foreground">À Votre Table</span>
          </Link>
          <h1 className="font-serif text-2xl font-semibold text-foreground">Administration</h1>
          <p className="mt-2 text-sm text-muted-foreground">Accès réservé à l’équipe d’À Votre Table</p>
        </div>
        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">E-mail</Label>
            <Input id="email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Mot de passe</Label>
            <Input id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>{loading ? "Connexion…" : "Se connecter"}</Button>
        </form>
        <p className="text-center text-sm">
          <Link to="/auth/forgot-password" className="text-muted-foreground hover:text-foreground">Mot de passe oublié&nbsp;?</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;

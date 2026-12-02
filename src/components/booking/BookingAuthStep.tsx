import { useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import GoogleSignInButton from "@/components/auth/GoogleSignInButton";
import { Mail } from "lucide-react";

type Mode = "signup" | "login" | "check-email";

type Props = {
  chefId: string;
  defaultEmail: string;
  fullName: string;
  onBack: () => void;
};

/**
 * Short account step shown when a signed-out visitor reaches payment.
 * Once a session exists, the parent booking flow returns to the recap.
 */
const BookingAuthStep = ({ chefId, defaultEmail, fullName, onBack }: Props) => {
  const { toast } = useToast();
  const [mode, setMode] = useState<Mode>("signup");
  const [email, setEmail] = useState(defaultEmail);
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      toast({ variant: "destructive", title: "Mot de passe trop court", description: "Au moins 6 caractères." });
      return;
    }
    setLoading(true);
    localStorage.setItem("pending_role", "client");
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { data: { full_name: fullName }, emailRedirectTo: window.location.origin },
    });
    setLoading(false);
    if (error) {
      localStorage.removeItem("pending_role");
      toast({ variant: "destructive", title: "Création du compte impossible", description: error.message });
      return;
    }
    if (data.session) return; // signed in right away: the booking flow takes over
    if (data.user && data.user.identities && data.user.identities.length === 0) {
      toast({ title: "Un compte existe déjà", description: "Connectez-vous avec cette adresse e-mail." });
      setMode("login");
      return;
    }
    setMode("check-email");
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setLoading(false);
    if (error) {
      toast({
        variant: "destructive",
        title: "Connexion impossible",
        description: error.message === "Invalid login credentials"
          ? "E-mail ou mot de passe incorrect."
          : error.message === "Email not confirmed"
          ? "Confirmez d'abord votre e-mail grâce au lien reçu."
          : error.message,
      });
    }
  };

  const handleGoogle = async () => {
    localStorage.setItem("pending_role", "client");
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: `${window.location.origin}/booking/${chefId}`,
    });
    if (result.error) {
      localStorage.removeItem("pending_role");
      toast({ variant: "destructive", title: "Connexion Google impossible", description: result.error.message });
    }
  };

  if (mode === "check-email") {
    return (
      <div className="space-y-5 animate-fade-in bg-card rounded-2xl border border-border/70 shadow-soft p-6 text-center">
        <div className="w-14 h-14 rounded-full bg-accent/10 flex items-center justify-center mx-auto">
          <Mail className="w-6 h-6 text-accent" aria-hidden="true" />
        </div>
        <h2 className="font-serif text-xl font-medium text-foreground">Confirmez votre adresse e-mail</h2>
        <p className="text-sm text-muted-foreground">
          Un lien de confirmation a été envoyé à <strong className="text-foreground">{email}</strong>.
          Cliquez dessus, puis revenez sur cet onglet : votre demande est conservée.
        </p>
        <Button onClick={() => { setPassword(""); setMode("login"); }} className="btn-brand-olive rounded-lg w-full">
          J'ai confirmé, me connecter
        </Button>
        <button type="button" onClick={onBack} className="text-sm text-muted-foreground hover:text-foreground min-h-[44px]">
          Retour au récapitulatif
        </button>
      </div>
    );
  }

  const isSignup = mode === "signup";

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="font-serif text-xl font-medium text-foreground">
          {isSignup ? "Créez votre compte pour continuer" : "Connectez-vous pour continuer"}
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          Votre demande est conservée. Un compte permet de suivre la réponse du chef et vos paiements.
        </p>
      </div>

      <div className="bg-card rounded-2xl border border-border/70 shadow-soft p-6 space-y-5">
        <GoogleSignInButton onClick={handleGoogle} disabled={loading} />

        <div className="relative">
          <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-border" /></div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-card px-2 text-muted-foreground">Ou par e-mail</span>
          </div>
        </div>

        <form onSubmit={isSignup ? handleSignup : handleLogin} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="booking-auth-email">E-mail</Label>
            <Input id="booking-auth-email" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="booking-auth-password">Mot de passe</Label>
              {!isSignup && (
                <Link to="/auth/forgot-password" className="text-xs text-muted-foreground hover:text-foreground">Mot de passe oublié ?</Link>
              )}
            </div>
            <Input
              id="booking-auth-password"
              type="password"
              autoComplete={isSignup ? "new-password" : "current-password"}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder={isSignup ? "6 caractères minimum" : "••••••••"}
              required
            />
          </div>
          <Button type="submit" disabled={loading} className="btn-brand-olive rounded-lg w-full">
            {loading ? "Un instant..." : isSignup ? "Créer mon compte" : "Me connecter"}
          </Button>
        </form>

        <p className="text-center text-sm text-muted-foreground">
          {isSignup ? "Déjà un compte ? " : "Pas encore de compte ? "}
          <button type="button" onClick={() => setMode(isSignup ? "login" : "signup")} className="text-foreground font-medium hover:underline min-h-[44px]">
            {isSignup ? "Se connecter" : "Créer un compte"}
          </button>
        </p>
      </div>

      <Button variant="outline" onClick={onBack} className="w-full rounded-lg">Retour au récapitulatif</Button>
    </div>
  );
};

export default BookingAuthStep;

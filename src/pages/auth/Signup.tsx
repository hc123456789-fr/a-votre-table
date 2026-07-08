import { useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import logo from "@/assets/logo-avt.png";
import { ChefHat, User, Utensils } from "lucide-react";

type RoleOption = "client" | "chef" | "extra";

const roleOptions: { value: RoleOption; label: string; desc: string; icon: React.ReactNode }[] = [
  { value: "client", label: "Particulier", desc: "Je cherche un chef à domicile", icon: <User size={20} /> },
  { value: "chef", label: "Chef", desc: "Je propose mes services culinaires", icon: <ChefHat size={20} /> },
  { value: "extra", label: "Extra", desc: "Je cherche des missions en cuisine", icon: <Utensils size={20} /> },
];

const Signup = () => {
  const [step, setStep] = useState<1 | 2>(1);
  const [role, setRole] = useState<RoleOption>("client");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const { toast } = useToast();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      toast({ variant: "destructive", title: "Erreur", description: "Le mot de passe doit contenir au moins 6 caractères." });
      return;
    }

    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
        emailRedirectTo: window.location.origin,
      },
    });
    
    if (error) {
      setLoading(false);
      toast({ variant: "destructive", title: "Erreur", description: error.message });
      return;
    }

    // Assign role via security definer function
    if (data.user) {
      await supabase.rpc("assign_role", { _user_id: data.user.id, _role: role });
    }

    setLoading(false);
    setSuccess(true);
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6 bg-background">
        <div className="text-center space-y-4 max-w-md">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
            <svg className="w-8 h-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
          </div>
          <h1 className="font-serif text-2xl font-semibold text-foreground">Vérifiez votre email</h1>
          <p className="text-muted-foreground">
            Un lien de confirmation a été envoyé à <strong className="text-foreground">{email}</strong>. Cliquez dessus pour activer votre compte.
          </p>
          <Link to="/auth/login" className="text-sm text-foreground font-medium hover:underline inline-block mt-4">
            Retour à la connexion
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex">
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm space-y-8">
          <div className="text-center">
            <Link to="/" className="inline-flex items-center gap-2 mb-8">
              <img src={logo} alt="À Votre Table" className="h-10 w-10" />
              <span className="font-serif text-xl font-semibold text-foreground">À Votre Table</span>
            </Link>
            <h1 className="font-serif text-2xl font-semibold text-foreground">Créer un compte</h1>
            <p className="text-sm text-muted-foreground mt-2">
              {step === 1 ? "Choisissez votre profil" : "Complétez vos informations"}
            </p>
          </div>

          {step === 1 ? (
            <div className="space-y-3">
              {roleOptions.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setRole(opt.value)}
                  className={`w-full flex items-center gap-4 p-4 rounded-md border transition-all text-left ${
                    role === opt.value
                      ? "border-foreground bg-secondary"
                      : "border-border hover:border-foreground/30"
                  }`}
                >
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    role === opt.value ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                  }`}>
                    {opt.icon}
                  </div>
                  <div>
                    <p className="font-medium text-foreground text-sm">{opt.label}</p>
                    <p className="text-xs text-muted-foreground">{opt.desc}</p>
                  </div>
                </button>
              ))}
              <Button className="w-full mt-4" onClick={() => setStep(2)}>
                Continuer
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSignup} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="fullName">Nom complet</Label>
                <Input id="fullName" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Jean Dupont" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="votre@email.com" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Mot de passe</Label>
                <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="6 caractères minimum" required />
              </div>
              <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={() => setStep(1)} className="flex-1">Retour</Button>
                <Button type="submit" className="flex-1" disabled={loading}>
                  {loading ? "Création..." : "Créer mon compte"}
                </Button>
              </div>
            </form>
          )}

          <p className="text-center text-sm text-muted-foreground">
            Déjà un compte ?{" "}
            <Link to="/auth/login" className="text-foreground font-medium hover:underline">Se connecter</Link>
          </p>
        </div>
      </div>

      <div className="hidden lg:block lg:w-1/2 bg-primary relative overflow-hidden">
        <div className="absolute inset-0 flex items-center justify-center p-12">
          <div className="text-center space-y-6">
            <h2 className="font-serif text-4xl font-semibold text-primary-foreground leading-tight">
              Rejoignez<br />l'expérience.
            </h2>
            <p className="text-primary-foreground/70 text-lg max-w-sm mx-auto">
              Des centaines de chefs et extras vous attendent.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;

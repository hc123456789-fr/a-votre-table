import { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
const sb = supabase as any;
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, ArrowRight, Check, Calendar, Users, UtensilsCrossed, User } from "lucide-react";
import Navbar from "@/components/Navbar";

const occasions = [
  "Dîner romantique", "Anniversaire", "Dîner entre amis", "Événement corporate",
  "Fête de famille", "Soirée spéciale", "Autre"
];

const BookingFlow = () => {
  const { chefId } = useParams<{ chefId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    date: "",
    timeSlot: "diner" as "dejeuner" | "diner" | "autre",
    guestCount: 4,
    occasion: "",
    cuisinePreferences: "",
    allergies: "",
    budgetPerPerson: 60,
    firstName: "",
    lastName: "",
    email: user?.email || "",
    phone: "",
    street: "",
    city: "",
    postalCode: "",
    notes: "",
  });

  const update = (field: string, value: any) => setFormData(prev => ({ ...prev, [field]: value }));

  const handleSubmit = async () => {
    if (!user) { navigate("/auth/login"); return; }
    setLoading(true);

    // Create address
    const { data: addr } = await supabase.from("addresses").insert({
      user_id: user.id,
      street: formData.street,
      city: formData.city,
      postal_code: formData.postalCode,
      label: "Booking",
    }).select().single();

    // Create booking
    const { error } = await sb.from("bookings").insert({
      client_id: user.id,
      chef_id: chefId!,
      date: formData.date,
      time_slot: formData.timeSlot,
      guest_count: formData.guestCount,
      occasion: formData.occasion,
      cuisine_preferences: formData.cuisinePreferences ? formData.cuisinePreferences.split(",").map(s => s.trim()) : [],
      allergies: formData.allergies,
      budget_per_person: formData.budgetPerPerson,
      address_id: addr?.id,
      client_notes: formData.notes,
    });

    setLoading(false);
    if (error) {
      toast({ variant: "destructive", title: "Erreur", description: error.message });
    } else {
      setSuccess(true);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-20 flex items-center justify-center min-h-[80vh]">
          <div className="text-center space-y-4 max-w-md px-6">
            <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center mx-auto">
              <Check className="w-8 h-8 text-accent" />
            </div>
            <h1 className="font-serif text-3xl font-bold text-foreground">Demande envoyée !</h1>
            <p className="text-muted-foreground">
              Votre demande a été transmise au chef. Vous recevrez une réponse rapidement.
            </p>
            <Link to="/dashboard/client" className="inline-flex items-center px-6 py-3 bg-primary text-primary-foreground rounded-lg font-semibold text-sm mt-4">
              Voir mes réservations
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const steps = [
    { num: 1, label: "Événement", icon: Calendar },
    { num: 2, label: "Préférences", icon: UtensilsCrossed },
    { num: 3, label: "Coordonnées", icon: User },
    { num: 4, label: "Récapitulatif", icon: Check },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-20 container mx-auto px-6 lg:px-12 py-12 max-w-2xl">
        <Link to={`/chefs/${chefId}`} className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground text-sm mb-8">
          <ArrowLeft size={16} /> Retour au profil
        </Link>

        <h1 className="font-serif text-3xl font-bold text-foreground mb-2">Demander un devis</h1>

        {/* Progress */}
        <div className="flex items-center gap-2 mb-10 mt-6">
          {steps.map((s, i) => (
            <div key={s.num} className="flex items-center gap-2 flex-1">
              <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold shrink-0 transition-colors ${
                step >= s.num ? "bg-accent text-accent-foreground" : "bg-muted text-muted-foreground"
              }`}>
                {step > s.num ? <Check size={16} /> : s.num}
              </div>
              {i < steps.length - 1 && <div className={`h-0.5 flex-1 rounded ${step > s.num ? "bg-accent" : "bg-border"}`} />}
            </div>
          ))}
        </div>

        {/* Step 1 */}
        {step === 1 && (
          <div className="space-y-6 animate-fade-in">
            <h2 className="font-serif text-xl font-bold text-foreground">Votre événement</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Date</Label>
                <Input type="date" value={formData.date} onChange={e => update("date", e.target.value)} min={new Date().toISOString().split("T")[0]} required />
              </div>
              <div className="space-y-2">
                <Label>Créneau</Label>
                <Select value={formData.timeSlot} onValueChange={v => update("timeSlot", v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="dejeuner">Déjeuner</SelectItem>
                    <SelectItem value="diner">Dîner</SelectItem>
                    <SelectItem value="autre">Autre</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Nombre d'invités</Label>
                <Input type="number" value={formData.guestCount} onChange={e => update("guestCount", parseInt(e.target.value))} min={1} max={50} />
              </div>
              <div className="space-y-2">
                <Label>Occasion</Label>
                <Select value={formData.occasion} onValueChange={v => update("occasion", v)}>
                  <SelectTrigger><SelectValue placeholder="Choisir" /></SelectTrigger>
                  <SelectContent>
                    {occasions.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button onClick={() => setStep(2)} disabled={!formData.date} className="bg-accent text-accent-foreground hover:bg-terracotta-dark rounded-lg w-full">
              Continuer <ArrowRight size={14} className="ml-2" />
            </Button>
          </div>
        )}

        {/* Step 2 */}
        {step === 2 && (
          <div className="space-y-6 animate-fade-in">
            <h2 className="font-serif text-xl font-bold text-foreground">Vos préférences</h2>
            <div className="space-y-2">
              <Label>Types de cuisine souhaités</Label>
              <Input placeholder="Française, Italienne, Japonaise..." value={formData.cuisinePreferences} onChange={e => update("cuisinePreferences", e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Allergies / Restrictions alimentaires</Label>
              <Textarea placeholder="Gluten, lactose, végétarien..." value={formData.allergies} onChange={e => update("allergies", e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Budget par personne (€)</Label>
              <Input type="number" value={formData.budgetPerPerson} onChange={e => update("budgetPerPerson", parseInt(e.target.value))} min={20} step={5} />
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setStep(1)} className="flex-1 rounded-lg">Retour</Button>
              <Button onClick={() => setStep(3)} className="flex-1 bg-accent text-accent-foreground hover:bg-terracotta-dark rounded-lg">
                Continuer <ArrowRight size={14} className="ml-2" />
              </Button>
            </div>
          </div>
        )}

        {/* Step 3 */}
        {step === 3 && (
          <div className="space-y-6 animate-fade-in">
            <h2 className="font-serif text-xl font-bold text-foreground">Vos coordonnées</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Prénom</Label>
                <Input value={formData.firstName} onChange={e => update("firstName", e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label>Nom</Label>
                <Input value={formData.lastName} onChange={e => update("lastName", e.target.value)} required />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Adresse</Label>
              <Input placeholder="Rue" value={formData.street} onChange={e => update("street", e.target.value)} required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Code postal</Label>
                <Input value={formData.postalCode} onChange={e => update("postalCode", e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label>Ville</Label>
                <Input value={formData.city} onChange={e => update("city", e.target.value)} required />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Téléphone</Label>
              <Input type="tel" value={formData.phone} onChange={e => update("phone", e.target.value)} placeholder="+33 6 12 34 56 78" />
            </div>
            <div className="space-y-2">
              <Label>Notes supplémentaires</Label>
              <Textarea value={formData.notes} onChange={e => update("notes", e.target.value)} placeholder="Informations complémentaires..." />
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setStep(2)} className="flex-1 rounded-lg">Retour</Button>
              <Button onClick={() => setStep(4)} disabled={!formData.street || !formData.city || !formData.postalCode} className="flex-1 bg-accent text-accent-foreground hover:bg-terracotta-dark rounded-lg">
                Récapitulatif <ArrowRight size={14} className="ml-2" />
              </Button>
            </div>
          </div>
        )}

        {/* Step 4 */}
        {step === 4 && (
          <div className="space-y-6 animate-fade-in">
            <h2 className="font-serif text-xl font-bold text-foreground">Récapitulatif</h2>
            <div className="bg-card rounded-xl border border-border p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div><span className="text-muted-foreground">Date</span><p className="font-semibold text-foreground">{new Date(formData.date).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p></div>
                <div><span className="text-muted-foreground">Créneau</span><p className="font-semibold text-foreground capitalize">{formData.timeSlot === "dejeuner" ? "Déjeuner" : formData.timeSlot === "diner" ? "Dîner" : "Autre"}</p></div>
                <div><span className="text-muted-foreground">Invités</span><p className="font-semibold text-foreground">{formData.guestCount} personnes</p></div>
                <div><span className="text-muted-foreground">Occasion</span><p className="font-semibold text-foreground">{formData.occasion || "—"}</p></div>
                <div><span className="text-muted-foreground">Budget</span><p className="font-semibold text-foreground">{formData.budgetPerPerson}€/pers.</p></div>
                <div><span className="text-muted-foreground">Adresse</span><p className="font-semibold text-foreground">{formData.street}, {formData.postalCode} {formData.city}</p></div>
              </div>
              {formData.cuisinePreferences && <div className="text-sm"><span className="text-muted-foreground">Cuisine</span><p className="text-foreground">{formData.cuisinePreferences}</p></div>}
              {formData.allergies && <div className="text-sm"><span className="text-muted-foreground">Allergies</span><p className="text-foreground">{formData.allergies}</p></div>}
              {formData.notes && <div className="text-sm"><span className="text-muted-foreground">Notes</span><p className="text-foreground">{formData.notes}</p></div>}
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setStep(3)} className="flex-1 rounded-lg">Retour</Button>
              <Button onClick={handleSubmit} disabled={loading} className="flex-1 bg-accent text-accent-foreground hover:bg-terracotta-dark rounded-lg">
                {loading ? "Envoi..." : "Envoyer la demande"}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BookingFlow;

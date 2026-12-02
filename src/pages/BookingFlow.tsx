import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, ArrowRight, Check, Calendar, Users, UtensilsCrossed, User, CreditCard } from "lucide-react";
import Navbar from "@/components/Navbar";
import { CHEF_RESPONSE_DELAY } from "@/lib/services";
import BookingPaymentStep from "@/components/booking/BookingPaymentStep";
import BookingAuthStep from "@/components/booking/BookingAuthStep";
import { EMPTY_BOOKING_FORM, MAX_DRAFT_STEP, clearBookingDraft, loadBookingDraft, saveBookingDraft } from "@/lib/bookingDraft";

type MenuWithItems = {
  id: string;
  title: string;
  description: string | null;
  price_per_person: number | null;
  cover_photo_url: string | null;
  menu_items: { id: string; name: string; category: string; description: string | null }[];
};

const occasions = [
  "Dîner romantique", "Anniversaire", "Dîner entre amis", "Événement corporate",
  "Fête de famille", "Soirée spéciale", "Autre"
];

const BookingFlow = () => {
  const { chefId } = useParams<{ chefId: string }>();
  const { user } = useAuth();
  const { toast } = useToast();
  const [initialDraft] = useState(() => (chefId ? loadBookingDraft(chefId) : null));
  const [step, setStep] = useState(initialDraft?.step ?? 1);
  const [authOpen, setAuthOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [chefMenus, setChefMenus] = useState<MenuWithItems[]>([]);
  const [bookingId, setBookingId] = useState<string | null>(null);
  const [bookingAmount, setBookingAmount] = useState(0);

  const [formData, setFormData] = useState(() => ({
    ...EMPTY_BOOKING_FORM,
    ...initialDraft?.formData,
    email: initialDraft?.formData.email || user?.email || "",
  }));

  // Keep the draft (form fields only, never card data) for this browser tab.
  useEffect(() => {
    if (!chefId || bookingId || step > MAX_DRAFT_STEP) return;
    saveBookingDraft(chefId, { step, formData });
  }, [chefId, bookingId, step, formData]);

  useEffect(() => {
    if (user?.email) setFormData(prev => (prev.email ? prev : { ...prev, email: user.email! }));
  }, [user?.email]);

  // Back to the recap once the account step produced a session.
  useEffect(() => {
    if (user && authOpen) {
      setAuthOpen(false);
      setStep(4);
      toast({ title: "Vous êtes connecté", description: "Vérifiez votre demande puis continuez vers le paiement." });
    }
  }, [user, authOpen, toast]);

  useEffect(() => {
    if (!chefId) return;
    const fetchMenus = async () => {
      const { data } = await supabase
        .from("menus")
        .select("id, title, description, price_per_person, cover_photo_url, menu_items(id, name, category, description)")
        .eq("chef_id", chefId)
        .eq("is_published", true);
      if (data) setChefMenus(data as MenuWithItems[]);
    };
    fetchMenus();
  }, [chefId]);

  const update = (field: string, value: any) => setFormData(prev => ({ ...prev, [field]: value }));

  const handleSubmit = async () => {
    if (!user) { setAuthOpen(true); return; }
    setLoading(true);

    // Create address
    const { data: addr } = await supabase.from("addresses").insert({
      user_id: user.id,
      street: formData.street,
      city: formData.city,
      postal_code: formData.postalCode,
      label: "Booking",
    }).select().single();

    // Financial fields (amount, commission, chef_payout) are computed server-side
    // by a BEFORE INSERT trigger from the referenced menu's price_per_person.
    const { data: created, error } = await (supabase as any).from("bookings").insert({
      client_id: user.id,
      chef_id: chefId!,
      event_date: formData.date,
      event_time: formData.time || null,
      guests: formData.guestCount,
      occasion: formData.occasion,
      dietary_requirements: formData.dietaryRequirements,
      address_id: addr?.id,
      address_text: `${formData.street}, ${formData.postalCode} ${formData.city}`,
      menu_notes: formData.notes,
      menu_id: formData.menuId || null,
      client_notes: formData.notes,
    }).select("id, amount").single();

    setLoading(false);
    if (error || !created) {
      toast({ variant: "destructive", title: "Erreur", description: error?.message ?? "Erreur inconnue" });
    } else {
      if (chefId) clearBookingDraft(chefId);
      setBookingId(created.id);
      setBookingAmount(Number(created.amount ?? 0));
      setStep(5);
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
            <h1 className="font-serif text-3xl font-medium text-foreground">Demande envoyée !</h1>
            <p className="text-muted-foreground">
              Votre demande a été transmise au chef. Il vous répond généralement sous {CHEF_RESPONSE_DELAY}.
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
    { num: 5, label: "Paiement", icon: CreditCard },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-20 container mx-auto px-6 lg:px-12 py-12 max-w-2xl">
        <Link to={`/chefs/${chefId}`} className="inline-flex items-center gap-2 min-h-[44px] text-muted-foreground hover:text-foreground text-sm mb-6">
          <ArrowLeft size={16} /> Retour au profil
        </Link>

        <p className="eyebrow mb-3">Réservation</p>
        <h1 className="font-serif text-3xl lg:text-4xl font-medium text-foreground mb-2">Votre demande de réservation</h1>
        <p className="text-sm text-muted-foreground">Le montant est seulement bloqué sur votre carte ; il n'est débité que si le chef accepte.</p>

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
            <h2 className="font-serif text-xl font-medium text-foreground">Votre événement</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Date</Label>
                <Input type="date" value={formData.date} onChange={e => update("date", e.target.value)} min={new Date().toISOString().split("T")[0]} required />
              </div>
              <div className="space-y-2">
                <Label>Heure</Label>
                <Input type="time" value={formData.time} onChange={e => update("time", e.target.value)} />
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
            <Button onClick={() => setStep(2)} disabled={!formData.date} className="btn-brand-olive rounded-lg w-full">
              Continuer <ArrowRight size={14} className="ml-2" />
            </Button>
          </div>
        )}

        {/* Step 2 */}
        {step === 2 && (
          <div className="space-y-6 animate-fade-in">
            <h2 className="font-serif text-xl font-medium text-foreground">Vos préférences</h2>
            
            {chefMenus.length > 0 && (
              <div className="space-y-3">
                <Label>Choisir un menu</Label>
                <div className="grid gap-3">
                  {chefMenus.map(menu => {
                    const selected = formData.menuId === menu.id;
                    const categories = ["amuse_bouche", "entree", "plat", "fromage", "dessert"] as const;
                    const categoryLabels: Record<string, string> = { amuse_bouche: "Amuse-bouche", entree: "Entrée", plat: "Plat", fromage: "Fromage", dessert: "Dessert" };
                    return (
                      <button
                        key={menu.id}
                        type="button"
                        onClick={() => update("menuId", selected ? "" : menu.id)}
                        className={`w-full text-left rounded-xl border-2 p-4 transition-all ${
                          selected ? "border-accent bg-accent/5" : "border-border hover:border-accent/40"
                        }`}
                      >
                        <div className="flex gap-4">
                          {menu.cover_photo_url && (
                            <img src={menu.cover_photo_url} alt={menu.title} className="w-20 h-20 rounded-lg object-cover shrink-0" />
                          )}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <h3 className="font-serif font-medium text-foreground">{menu.title}</h3>
                              {menu.price_per_person && (
                                <span className="text-accent font-bold whitespace-nowrap">{menu.price_per_person}€/pers.</span>
                              )}
                            </div>
                            {menu.description && <p className="text-muted-foreground text-sm mt-1 line-clamp-2">{menu.description}</p>}
                            <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs text-muted-foreground">
                              {categories.map(cat => {
                                const items = menu.menu_items.filter(i => i.category === cat);
                                if (!items.length) return null;
                                return <span key={cat}>{categoryLabels[cat]}: {items.map(i => i.name).join(", ")}</span>;
                              })}
                            </div>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs text-muted-foreground">Le choix du menu détermine le montant de votre réservation.</p>
              </div>
            )}

            <div className="space-y-2">
              <Label>Allergies / Restrictions alimentaires</Label>
              <Textarea placeholder="Gluten, lactose, végétarien..." value={formData.dietaryRequirements} onChange={e => update("dietaryRequirements", e.target.value)} />
            </div>
            {!formData.menuId && (
              <div className="space-y-2">
                <Label>Budget par personne (€)</Label>
                <Input type="number" value={formData.budgetPerPerson} onChange={e => update("budgetPerPerson", parseInt(e.target.value))} min={20} step={5} />
              </div>
            )}
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setStep(1)} className="flex-1 rounded-lg">Retour</Button>
              <Button onClick={() => setStep(3)} disabled={chefMenus.length > 0 && !formData.menuId} className="flex-1 btn-brand-olive rounded-lg">
                Continuer <ArrowRight size={14} className="ml-2" />
              </Button>
            </div>
          </div>
        )}

        {/* Step 3 */}
        {step === 3 && (
          <div className="space-y-6 animate-fade-in">
            <h2 className="font-serif text-xl font-medium text-foreground">Vos coordonnées</h2>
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
            {!user && (
              <div className="space-y-2">
                <Label htmlFor="booking-email">E-mail</Label>
                <Input id="booking-email" type="email" autoComplete="email" value={formData.email} onChange={e => update("email", e.target.value)} placeholder="vous@exemple.fr" required />
                <p className="text-xs text-muted-foreground">Il servira à créer votre compte avant le paiement.</p>
              </div>
            )}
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
              <Button onClick={() => setStep(4)} disabled={!formData.street || !formData.city || !formData.postalCode || (!user && !/^\S+@\S+\.\S+$/.test(formData.email.trim()))} className="flex-1 btn-brand-olive rounded-lg">
                Récapitulatif <ArrowRight size={14} className="ml-2" />
              </Button>
            </div>
          </div>
        )}

        {/* Step 4 */}
        {step === 4 && authOpen && !user && chefId && (
          <BookingAuthStep
            chefId={chefId}
            defaultEmail={formData.email}
            fullName={`${formData.firstName} ${formData.lastName}`.trim()}
            onBack={() => setAuthOpen(false)}
          />
        )}

        {step === 4 && !(authOpen && !user) && (
          <div className="space-y-6 animate-fade-in">
            <h2 className="font-serif text-xl font-medium text-foreground">Récapitulatif</h2>
            <div className="bg-card rounded-2xl border border-border/70 shadow-soft p-6 space-y-4">
              {(() => {
                const selectedMenu = chefMenus.find(m => m.id === formData.menuId);
                const pricePerPerson = selectedMenu?.price_per_person || formData.budgetPerPerson;
                const total = pricePerPerson * formData.guestCount;
                return (
                  <>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div><span className="text-muted-foreground">Date</span><p className="font-semibold text-foreground">{new Date(formData.date).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p></div>
                      <div><span className="text-muted-foreground">Heure</span><p className="font-semibold text-foreground">{formData.time || "À définir"}</p></div>
                      <div><span className="text-muted-foreground">Invités</span><p className="font-semibold text-foreground">{formData.guestCount} personnes</p></div>
                      <div><span className="text-muted-foreground">Occasion</span><p className="font-semibold text-foreground">{formData.occasion || "—"}</p></div>
                      <div><span className="text-muted-foreground">Prix/pers.</span><p className="font-semibold text-foreground">{pricePerPerson}€</p></div>
                      <div><span className="text-muted-foreground">Total estimé</span><p className="font-semibold text-accent">{total}€</p></div>
                    </div>
                    {selectedMenu && (
                      <div className="text-sm border-t border-border pt-3">
                        <span className="text-muted-foreground">Menu sélectionné</span>
                        <p className="font-semibold text-foreground">{selectedMenu.title}</p>
                      </div>
                    )}
                    <div className="text-sm"><span className="text-muted-foreground">Adresse</span><p className="text-foreground">{formData.street}, {formData.postalCode} {formData.city}</p></div>
                    {formData.dietaryRequirements && <div className="text-sm"><span className="text-muted-foreground">Restrictions</span><p className="text-foreground">{formData.dietaryRequirements}</p></div>}
                    {formData.notes && <div className="text-sm"><span className="text-muted-foreground">Notes</span><p className="text-foreground">{formData.notes}</p></div>}
                  </>
                );
              })()}
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setStep(3)} className="flex-1 rounded-lg">Retour</Button>
              <Button onClick={handleSubmit} disabled={loading} className="flex-1 btn-brand-olive rounded-lg">
                {loading ? "Envoi..." : "Continuer vers le paiement"}
              </Button>
            </div>
          </div>
        )}

        {/* Step 5 — paiement */}
        {step === 5 && bookingId && (
          <BookingPaymentStep
            bookingId={bookingId}
            amount={bookingAmount}
            returnUrl={`${window.location.origin}/dashboard/client?payment=success`}
          />
        )}
      </div>
    </div>
  );
};

export default BookingFlow;

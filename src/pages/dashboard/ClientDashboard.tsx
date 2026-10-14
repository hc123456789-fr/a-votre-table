import { safeStripeEnvironment, isVisibleToChef, needsClientPayment } from "@/lib/stripe";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Calendar, MessageSquare, Settings, ArrowRight, X, MapPin, Users, Utensils } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import Navbar from "@/components/Navbar";
import BookingPaymentStep from "@/components/booking/BookingPaymentStep";
import { PaymentTestModeBanner } from "@/components/PaymentTestModeBanner";
import ChatPanel from "@/components/ChatPanel";
import ImageUploadButton from "@/components/upload/ImageUploadButton";

const sb = supabase as any;

const tabs = [
  { key: "bookings", label: "Réservations", icon: Calendar },
  { key: "messages", label: "Messages", icon: MessageSquare },
  { key: "settings", label: "Profil", icon: Settings },
];

const statusLabels: Record<string, { label: string; color: string }> = {
  pending: { label: "En attente", color: "bg-yellow-100 text-yellow-800" },
  accepted: { label: "Acceptée", color: "bg-blue-100 text-blue-800" },
  declined: { label: "Refusée", color: "bg-red-100 text-red-800" },
  paid: { label: "Confirmée", color: "bg-accent/10 text-accent" },
  completed: { label: "Terminée", color: "bg-primary/10 text-primary" },
  cancelled: { label: "Annulée", color: "bg-muted text-muted-foreground" },
  refunded: { label: "Remboursée", color: "bg-muted text-muted-foreground" },
};

const ClientDashboard = () => {
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const [tab, setTab] = useState("bookings");
  const [bookings, setBookings] = useState<any[]>([]);
  const [payingId, setPayingId] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("payment") === "success") {
      toast({ title: "Paiement sécurisé", description: "Votre demande a été transmise au chef. Le montant ne sera débité qu'après son acceptation." });
      window.history.replaceState({}, "", window.location.pathname);
    }
  }, []);
  const [addresses, setAddresses] = useState<any[]>([]);
  const [, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState<any | null>(null);

  // Profile fields — keep first/last separated client-side; persist combined in full_name
  const [editFirstName, setEditFirstName] = useState("");
  const [editLastName, setEditLastName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editBio, setEditBio] = useState("");

  // Address (default)
  const [addr, setAddr] = useState({ street: "", city: "", postal_code: "", label: "Domicile" });

  useEffect(() => { if (user) fetchAll(); /* eslint-disable-next-line */ }, [user]);

  useEffect(() => {
    const parts = (profile?.full_name || "").trim().split(/\s+/);
    setEditFirstName(parts[0] || "");
    setEditLastName(parts.slice(1).join(" ") || "");
    setEditPhone(profile?.phone || "");
    setEditBio(profile?.bio || "");
  }, [profile]);

  const fetchAll = async () => {
    const [bRes, aRes] = await Promise.all([
      sb.from("bookings").select("*").eq("client_id", user!.id).order("event_date", { ascending: false }),
      sb.from("addresses").select("*").eq("user_id", user!.id).order("is_default", { ascending: false }),
    ]);
    const bookingData = bRes.data || [];
    if (bookingData.length > 0) {
      const chefIds = [...new Set(bookingData.map((b: any) => b.chef_id as string))] as string[];
      const menuIds = bookingData.map((b: any) => b.menu_id).filter(Boolean) as string[];
      const [{ data: chefProfs }, menuRes] = await Promise.all([
        supabase.from("profiles").select("user_id, full_name, avatar_url").in("user_id", chefIds),
        menuIds.length > 0 ? sb.from("menus").select("id, title").in("id", menuIds) : Promise.resolve({ data: [] }),
      ]);
      const cMap = new Map((chefProfs || []).map((p: any) => [p.user_id, p]));
      const mMap = new Map((menuRes.data || []).map((m: any) => [m.id, m]));
      bookingData.forEach((b: any) => {
        b._chef = cMap.get(b.chef_id);
        b._menu = b.menu_id ? mMap.get(b.menu_id) : null;
      });
    }
    setBookings(bookingData);
    setAddresses(aRes.data || []);
    const defAddr = (aRes.data || []).find((a: any) => a.is_default) || (aRes.data || [])[0];
    if (defAddr) {
      setAddr({ street: defAddr.street || "", city: defAddr.city || "", postal_code: defAddr.postal_code || "", label: defAddr.label || "Domicile" });
    }
    setLoading(false);
  };

  const handleSaveProfile = async () => {
    const fullName = `${editFirstName.trim()} ${editLastName.trim()}`.trim();
    await supabase.from("profiles").update({
      full_name: fullName,
      phone: editPhone.trim() || null,
      bio: editBio.trim() || null,
    }).eq("user_id", user!.id);
    toast({ title: "Profil mis à jour !" });
  };

  const handleSaveAddress = async () => {
    if (!addr.street.trim() || !addr.city.trim() || !addr.postal_code.trim()) {
      toast({ title: "Adresse incomplète", description: "Rue, ville et code postal requis.", variant: "destructive" });
      return;
    }
    const existing = addresses.find(a => a.is_default) || addresses[0];
    if (existing) {
      await sb.from("addresses").update({
        street: addr.street.trim(), city: addr.city.trim(),
        postal_code: addr.postal_code.trim(), label: addr.label || "Domicile",
      }).eq("id", existing.id);
    } else {
      await sb.from("addresses").insert({
        user_id: user!.id, street: addr.street.trim(), city: addr.city.trim(),
        postal_code: addr.postal_code.trim(), label: addr.label || "Domicile", is_default: true,
      });
    }
    toast({ title: "Adresse enregistrée !" });
    fetchAll();
  };

  const handleAvatarUploaded = async (publicUrl: string | null) => {
    if (!publicUrl) return;
    await supabase.from("profiles").update({ avatar_url: publicUrl }).eq("user_id", user!.id);
    window.location.reload();
  };

  const canCancel = (b: any) => ["pending", "accepted"].includes(b.status);

  const handleCancel = async (booking: any) => {
    if (!canCancel(booking)) return;
    const eventAt = new Date(`${booking.event_date}T${booking.event_time ?? "12:00:00"}`);
    const isLate = (eventAt.getTime() - Date.now()) / 36e5 < 24;
    if (isLate && !window.confirm(
      "Votre prestation a lieu dans moins de 24 h : une caution de 30 % du montant reste acquise au chef. Confirmer l'annulation ?"
    )) return;
    const reason = window.prompt("Motif de l'annulation (optionnel) :") || null;
    const { data, error } = await supabase.functions.invoke("booking-payment-action", {
      body: { bookingId: booking.id, action: "cancel", reason, environment: safeStripeEnvironment() },
    });
    if (error || data?.error) {
      toast({
        variant: "destructive",
        title: "Annulation impossible",
        description: data?.error || "Réessayez dans un instant.",
      });
      return;
    }
    toast({
      title: "Réservation annulée",
      description: data?.depositKept
        ? `Une caution de ${data.depositKept}€ a été conservée, le reste vous est restitué.`
        : data?.refunded ? "Le paiement a été remboursé." : "Le paiement a été libéré.",
    });
    setSelectedBooking(null);
    fetchAll();
  };


  const upcoming = bookings.filter(b => ["pending", "accepted", "paid"].includes(b.status));
  const past = bookings.filter(b => ["completed", "cancelled", "refunded", "declined"].includes(b.status));

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-20"><PaymentTestModeBanner /></div>
      <div className="flex">
        <aside className="hidden lg:block w-64 min-h-screen bg-card border-r border-border p-6 pt-8">
          <div className="mb-8">
            <p className="font-serif font-bold text-foreground text-lg">{profile?.full_name || "Mon espace"}</p>
            <p className="text-xs text-muted-foreground mt-1">Espace client</p>
          </div>
          <nav className="space-y-1">
            {tabs.map(t => (
              <button key={t.key} onClick={() => setTab(t.key)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                  tab === t.key ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"
                }`}>
                <t.icon size={18} /> {t.label}
              </button>
            ))}
          </nav>
        </aside>

        <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border flex z-40">
          {tabs.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`flex-1 flex flex-col items-center gap-1 py-3 text-xs font-medium ${tab === t.key ? "text-accent" : "text-muted-foreground"}`}>
              <t.icon size={18} /> {t.label}
            </button>
          ))}
        </div>

        <main className="flex-1 p-6 lg:p-10 pb-24 lg:pb-10">
          {tab === "bookings" && (
            <div className="space-y-8">
              <h1 className="font-serif text-3xl font-bold text-foreground">Mes réservations</h1>
              <div>
                <h2 className="font-semibold text-foreground mb-4">À venir</h2>
                {upcoming.length === 0 ? (
                  <div className="bg-card rounded-xl border border-border p-8 text-center">
                    <p className="text-muted-foreground">Aucune réservation à venir</p>
                    <Link to="/chefs" className="inline-flex items-center gap-2 text-accent font-semibold text-sm mt-3">
                      Trouver un chef <ArrowRight size={14} />
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {upcoming.map(b => (
                      <button
                        key={b.id} onClick={() => setSelectedBooking(b)}
                        className="w-full text-left bg-card rounded-xl border border-border p-5 flex items-center justify-between hover:border-accent transition-colors"
                      >
                        <div className="flex-1 min-w-0">
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${statusLabels[b.status]?.color}`}>
                            {needsClientPayment(b) ? "Paiement à finaliser" : statusLabels[b.status]?.label}
                          </span>
                          <p className="font-serif font-bold text-foreground mt-1">
                            {new Date(b.event_date).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "long" })}
                            {b._chef?.full_name && <span className="text-muted-foreground font-normal"> · avec {b._chef.full_name}</span>}
                          </p>
                          <p className="text-sm text-muted-foreground">{b.guests} invités · {b.occasion || "Dîner"}</p>
                        </div>
                        <div className="text-right shrink-0 ml-3">
                          {b.amount && <p className="text-sm font-semibold text-foreground">{Number(b.amount)}€</p>}
                          <p className="text-xs text-muted-foreground mt-1">Détails →</p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              {past.length > 0 && (
                <div>
                  <h2 className="font-semibold text-foreground mb-4">Passées</h2>
                  <div className="space-y-3">
                    {past.map(b => (
                      <button
                        key={b.id} onClick={() => setSelectedBooking(b)}
                        className="w-full text-left bg-card rounded-xl border border-border p-5 flex items-center justify-between opacity-80 hover:opacity-100 transition-opacity"
                      >
                        <div>
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${statusLabels[b.status]?.color}`}>
                            {statusLabels[b.status]?.label}
                          </span>
                          <p className="font-serif font-bold text-foreground mt-1">
                            {new Date(b.event_date).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}
                            {b._chef?.full_name && <span className="text-muted-foreground font-normal"> · avec {b._chef.full_name}</span>}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === "messages" && <ChatPanel />}

          {tab === "settings" && (
            <div className="max-w-2xl space-y-6">
              <h1 className="font-serif text-3xl font-bold text-foreground">Mon profil</h1>

              {/* Avatar */}
              <div className="bg-card rounded-xl border border-border p-6">
                <h2 className="font-serif font-bold text-foreground mb-4">Photo de profil</h2>
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-full overflow-hidden bg-muted shrink-0">
                    {profile?.avatar_url ? (
                      <img src={profile.avatar_url} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center font-serif text-2xl text-muted-foreground">
                        {profile?.full_name?.charAt(0) || "?"}
                      </div>
                    )}
                  </div>
                  <ImageUploadButton
                    bucket="menu-photos" prefix="avatar" withPreview
                    label={profile?.avatar_url ? "Changer la photo" : "Ajouter une photo"}
                    onUploaded={({ publicUrl }) => handleAvatarUploaded(publicUrl)}
                  />
                </div>
              </div>

              {/* Identité */}
              <div className="bg-card rounded-xl border border-border p-6 space-y-4">
                <h2 className="font-serif font-bold text-foreground">Informations personnelles</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2"><Label>Prénom</Label><Input value={editFirstName} onChange={e => setEditFirstName(e.target.value)} /></div>
                  <div className="space-y-2"><Label>Nom</Label><Input value={editLastName} onChange={e => setEditLastName(e.target.value)} /></div>
                </div>
                <div className="space-y-2"><Label>Email</Label><Input value={user?.email || ""} disabled className="bg-muted" /></div>
                <div className="space-y-2"><Label>Téléphone</Label><Input value={editPhone} onChange={e => setEditPhone(e.target.value)} placeholder="+33 6 12 34 56 78" /></div>
                <div className="space-y-2"><Label>Bio</Label><Textarea value={editBio} onChange={e => setEditBio(e.target.value)} placeholder="Quelques mots sur vous..." rows={3} /></div>
                <Button onClick={handleSaveProfile} className="bg-accent text-accent-foreground hover:bg-terracotta-dark rounded-lg">Enregistrer</Button>
              </div>

              {/* Adresse */}
              <div className="bg-card rounded-xl border border-border p-6 space-y-4">
                <h2 className="font-serif font-bold text-foreground">Adresse principale</h2>
                <div className="space-y-2"><Label>Rue</Label><Input value={addr.street} onChange={e => setAddr(a => ({ ...a, street: e.target.value }))} placeholder="12 rue de la Paix" /></div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2"><Label>Code postal</Label><Input value={addr.postal_code} onChange={e => setAddr(a => ({ ...a, postal_code: e.target.value }))} placeholder="75002" /></div>
                  <div className="space-y-2"><Label>Ville</Label><Input value={addr.city} onChange={e => setAddr(a => ({ ...a, city: e.target.value }))} placeholder="Paris" /></div>
                </div>
                <Button onClick={handleSaveAddress} className="bg-accent text-accent-foreground hover:bg-terracotta-dark rounded-lg">Enregistrer l'adresse</Button>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Booking detail modal */}
      {selectedBooking && (
        <div className="fixed inset-0 bg-foreground/60 z-50 flex items-center justify-center p-4" onClick={() => { setSelectedBooking(null); setPayingId(null); }}>
          <div className="bg-card rounded-xl border border-border p-6 max-w-lg w-full max-h-[85vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-start justify-between mb-4">
              <div>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${statusLabels[selectedBooking.status]?.color}`}>
                  {statusLabels[selectedBooking.status]?.label}
                </span>
                <h2 className="font-serif text-2xl font-bold text-foreground mt-2">
                  {new Date(selectedBooking.event_date).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
                </h2>
                {selectedBooking.event_time && <p className="text-sm text-muted-foreground">à {selectedBooking.event_time.slice(0,5)}</p>}
              </div>
              <button onClick={() => setSelectedBooking(null)} className="text-muted-foreground hover:text-foreground"><X size={20} /></button>
            </div>

            <div className="space-y-3 text-sm">
              {selectedBooking._chef?.full_name && (
                <div className="flex gap-2 items-start"><Utensils size={16} className="text-muted-foreground mt-0.5" /><span><b>Chef :</b> {selectedBooking._chef.full_name}</span></div>
              )}
              <div className="flex gap-2 items-start"><Users size={16} className="text-muted-foreground mt-0.5" /><span><b>{selectedBooking.guests} invités</b>{selectedBooking.occasion && ` · ${selectedBooking.occasion}`}</span></div>
              {(selectedBooking.address_text) && (
                <div className="flex gap-2 items-start"><MapPin size={16} className="text-muted-foreground mt-0.5" /><span>{selectedBooking.address_text}</span></div>
              )}
              {selectedBooking._menu?.title && <p><b>Menu :</b> {selectedBooking._menu.title}</p>}
              {selectedBooking.dietary_requirements && <p><b>Restrictions :</b> {selectedBooking.dietary_requirements}</p>}
              {selectedBooking.client_notes && <p className="italic text-muted-foreground">"{selectedBooking.client_notes}"</p>}
              {selectedBooking.amount && (
                <div className="pt-2 border-t border-border">
                  <p className="font-semibold text-foreground">Total : {Number(selectedBooking.amount)}€</p>
                </div>
              )}
              {selectedBooking.cancel_reason && <p className="text-muted-foreground"><b>Motif annulation :</b> {selectedBooking.cancel_reason}</p>}
            </div>

            {needsClientPayment(selectedBooking) && (
              <div className="mt-6 space-y-3">
                <p className="text-sm text-muted-foreground">Votre demande n'est transmise au chef qu'une fois le paiement sécurisé.</p>
                {payingId === selectedBooking.id ? (
                  <BookingPaymentStep
                    bookingId={selectedBooking.id}
                    amount={Number(selectedBooking.amount ?? 0)}
                    returnUrl={`${window.location.origin}/dashboard/client?payment=success`}
                  />
                ) : (
                  <Button className="btn-brand-olive rounded-lg w-full" onClick={() => setPayingId(selectedBooking.id)}>
                    Finaliser le paiement
                  </Button>
                )}
              </div>
            )}

            <div className="flex gap-2 mt-6">
              {canCancel(selectedBooking) ? (
                <Button variant="outline" className="rounded-lg text-destructive border-destructive/30" onClick={() => handleCancel(selectedBooking)}>
                  Annuler la réservation
                </Button>
              ) : (
                <p className="text-xs text-muted-foreground">Cette réservation ne peut plus être annulée depuis votre espace. Contactez-nous au besoin.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClientDashboard;

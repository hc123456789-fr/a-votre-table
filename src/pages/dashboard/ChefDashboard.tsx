import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
const sb = supabase as any;
import { useAuth } from "@/contexts/AuthContext";
import { Calendar, MessageSquare, Briefcase, Users, Euro, Settings, Star, Check, X, Clock, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import Navbar from "@/components/Navbar";

const tabs = [
  { key: "requests", label: "Demandes", icon: Clock },
  { key: "bookings", label: "Réservations", icon: Calendar },
  { key: "jobs", label: "Extras", icon: Briefcase },
  { key: "earnings", label: "Revenus", icon: Euro },
  { key: "profile", label: "Profil", icon: Settings },
  { key: "messages", label: "Messages", icon: MessageSquare },
];

const statusLabels: Record<string, { label: string; color: string }> = {
  pending: { label: "En attente", color: "bg-yellow-100 text-yellow-800" },
  accepted: { label: "Accepté", color: "bg-blue-100 text-blue-800" },
  declined: { label: "Refusé", color: "bg-red-100 text-red-800" },
  paid: { label: "Confirmé", color: "bg-accent/10 text-accent" },
  completed: { label: "Terminé", color: "bg-primary/10 text-primary" },
  cancelled: { label: "Annulé", color: "bg-muted text-muted-foreground" },
};

const ChefDashboard = () => {
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const [tab, setTab] = useState("requests");
  const [bookings, setBookings] = useState<any[]>([]);
  const [chefProfile, setChefProfile] = useState<any>(null);
  const [jobPostings, setJobPostings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Profile form
  const [editProfile, setEditProfile] = useState({
    tagline: "", specialty: "", location: "", price_from: "", training: "",
    travel_radius_km: 20, cuisine_types: "",
  });
  const [editBio, setEditBio] = useState("");

  useEffect(() => {
    if (user) fetchAll();
  }, [user]);

  const fetchAll = async () => {
    const [bookingRes, chefRes, jobRes] = await Promise.all([
      sb.from("bookings").select("*").eq("chef_id", user!.id).order("date", { ascending: false }),
      supabase.from("chef_profiles").select("*").eq("user_id", user!.id).single(),
      sb.from("job_postings").select("*").eq("chef_id", user!.id).order("date", { ascending: false }),
    ]);
    setBookings(bookingRes.data || []);
    setJobPostings(jobRes.data || []);
    if (chefRes.data) {
      setChefProfile(chefRes.data);
      setEditProfile({
        tagline: chefRes.data.tagline || "",
        specialty: chefRes.data.specialty || "",
        location: chefRes.data.location || "",
        price_from: chefRes.data.price_from?.toString() || "",
        training: chefRes.data.training || "",
        travel_radius_km: chefRes.data.travel_radius_km || 20,
        cuisine_types: (chefRes.data.cuisine_types || []).join(", "),
      });
    }
    setEditBio(profile?.bio || "");
    setLoading(false);
  };

  const handleBookingAction = async (bookingId: string, action: "accepted" | "declined") => {
    await sb.from("bookings").update({ status: action }).eq("id", bookingId);
    toast({ title: action === "accepted" ? "Réservation acceptée" : "Réservation refusée" });
    fetchAll();
  };

  const handleSaveProfile = async () => {
    await Promise.all([
      supabase.from("chef_profiles").update({
        tagline: editProfile.tagline,
        specialty: editProfile.specialty,
        location: editProfile.location,
        price_from: editProfile.price_from ? parseFloat(editProfile.price_from) : null,
        training: editProfile.training,
        travel_radius_km: editProfile.travel_radius_km,
        cuisine_types: editProfile.cuisine_types.split(",").map(s => s.trim()).filter(Boolean),
      }).eq("user_id", user!.id),
      supabase.from("profiles").update({ bio: editBio }).eq("user_id", user!.id),
    ]);
    toast({ title: "Profil mis à jour !" });
  };

  const pendingBookings = bookings.filter(b => b.status === "pending");
  const confirmedBookings = bookings.filter(b => ["accepted", "paid"].includes(b.status));
  const completedBookings = bookings.filter(b => b.status === "completed");

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-20 flex">
        <aside className="hidden lg:block w-64 min-h-screen bg-card border-r border-border p-6 pt-8">
          <div className="mb-8">
            <p className="font-serif font-bold text-foreground text-lg">{profile?.full_name || "Chef"}</p>
            <p className="text-xs text-muted-foreground mt-1">Espace chef</p>
          </div>
          <nav className="space-y-1">
            {tabs.map(t => (
              <button key={t.key} onClick={() => setTab(t.key)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                  tab === t.key ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"
                }`}>
                <t.icon size={18} /> {t.label}
                {t.key === "requests" && pendingBookings.length > 0 && (
                  <span className="ml-auto bg-accent text-accent-foreground text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">{pendingBookings.length}</span>
                )}
              </button>
            ))}
          </nav>
        </aside>

        <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border flex z-40">
          {tabs.slice(0, 5).map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`flex-1 flex flex-col items-center gap-1 py-3 text-xs font-medium ${tab === t.key ? "text-accent" : "text-muted-foreground"}`}>
              <t.icon size={18} /> {t.label}
            </button>
          ))}
        </div>

        <main className="flex-1 p-6 lg:p-10 pb-24 lg:pb-10">
          {/* Requests */}
          {tab === "requests" && (
            <div className="space-y-6">
              <h1 className="font-serif text-3xl font-bold text-foreground">Demandes de réservation</h1>
              {pendingBookings.length === 0 ? (
                <div className="bg-card rounded-xl border border-border p-12 text-center">
                  <Clock size={40} className="mx-auto text-muted-foreground/30 mb-4" />
                  <p className="text-muted-foreground">Aucune demande en attente.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {pendingBookings.map(b => (
                    <div key={b.id} className="bg-card rounded-xl border border-border p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <p className="font-serif font-bold text-foreground text-lg">
                            {new Date(b.date).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}
                          </p>
                          <p className="text-sm text-muted-foreground">{b.guest_count} invités · {b.occasion || "Dîner"} · {Number(b.budget_per_person || 0)}€/pers.</p>
                        </div>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${statusLabels.pending.color}`}>
                          {statusLabels.pending.label}
                        </span>
                      </div>
                      {b.client_notes && <p className="text-sm text-muted-foreground mb-4 italic">"{b.client_notes}"</p>}
                      <div className="flex gap-3">
                        <Button onClick={() => handleBookingAction(b.id, "accepted")} className="bg-accent text-accent-foreground hover:bg-terracotta-dark rounded-lg flex-1">
                          <Check size={16} className="mr-2" /> Accepter
                        </Button>
                        <Button variant="outline" onClick={() => handleBookingAction(b.id, "declined")} className="rounded-lg flex-1">
                          <X size={16} className="mr-2" /> Refuser
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Bookings */}
          {tab === "bookings" && (
            <div className="space-y-6">
              <h1 className="font-serif text-3xl font-bold text-foreground">Réservations confirmées</h1>
              {confirmedBookings.length === 0 ? (
                <div className="bg-card rounded-xl border border-border p-12 text-center">
                  <p className="text-muted-foreground">Aucune réservation confirmée.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {confirmedBookings.map(b => (
                    <div key={b.id} className="bg-card rounded-xl border border-border p-5 flex items-center justify-between">
                      <div>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${statusLabels[b.status]?.color}`}>{statusLabels[b.status]?.label}</span>
                        <p className="font-serif font-bold text-foreground mt-1">
                          {new Date(b.date).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "long" })}
                        </p>
                        <p className="text-sm text-muted-foreground">{b.guest_count} invités</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Jobs */}
          {tab === "jobs" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h1 className="font-serif text-3xl font-bold text-foreground">Mes annonces extras</h1>
                <Link to="/extras-jobs/post" className="inline-flex items-center px-5 py-2.5 bg-accent text-accent-foreground rounded-lg text-sm font-semibold hover:bg-terracotta-dark transition-colors">
                  Nouvelle annonce
                </Link>
              </div>
              {jobPostings.length === 0 ? (
                <div className="bg-card rounded-xl border border-border p-12 text-center">
                  <Briefcase size={40} className="mx-auto text-muted-foreground/30 mb-4" />
                  <p className="text-muted-foreground">Aucune annonce publiée.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {jobPostings.map(j => (
                    <div key={j.id} className="bg-card rounded-xl border border-border p-5">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-serif font-bold text-foreground">{j.event_type || "Mission"} — {j.role_needed}</p>
                          <p className="text-sm text-muted-foreground">{new Date(j.date).toLocaleDateString("fr-FR")} · {j.location}</p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${j.status === "open" ? "bg-accent/10 text-accent" : "bg-muted text-muted-foreground"}`}>
                          {j.status === "open" ? "Ouvert" : j.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Earnings */}
          {tab === "earnings" && (
            <div className="space-y-6">
              <h1 className="font-serif text-3xl font-bold text-foreground">Revenus</h1>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-card rounded-xl border border-border p-6 text-center">
                  <p className="text-3xl font-bold text-accent">{completedBookings.length}</p>
                  <p className="text-sm text-muted-foreground mt-1">Prestations terminées</p>
                </div>
                <div className="bg-card rounded-xl border border-border p-6 text-center">
                  <p className="text-3xl font-bold text-foreground">
                    {completedBookings.reduce((s, b) => s + (Number(b.total_amount) || 0), 0)}€
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">Revenus totaux</p>
                </div>
                <div className="bg-card rounded-xl border border-border p-6 text-center">
                  <p className="text-3xl font-bold text-foreground">{confirmedBookings.length}</p>
                  <p className="text-sm text-muted-foreground mt-1">À venir</p>
                </div>
              </div>
            </div>
          )}

          {/* Profile */}
          {tab === "profile" && (
            <div className="space-y-6 max-w-2xl">
              <h1 className="font-serif text-3xl font-bold text-foreground">Mon profil chef</h1>
              <div className="bg-card rounded-xl border border-border p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2"><Label>Tagline</Label><Input value={editProfile.tagline} onChange={e => setEditProfile(p => ({ ...p, tagline: e.target.value }))} placeholder="Votre accroche" /></div>
                  <div className="space-y-2"><Label>Spécialité</Label><Input value={editProfile.specialty} onChange={e => setEditProfile(p => ({ ...p, specialty: e.target.value }))} /></div>
                  <div className="space-y-2"><Label>Ville</Label><Input value={editProfile.location} onChange={e => setEditProfile(p => ({ ...p, location: e.target.value }))} /></div>
                  <div className="space-y-2"><Label>Prix à partir de (€/pers.)</Label><Input type="number" value={editProfile.price_from} onChange={e => setEditProfile(p => ({ ...p, price_from: e.target.value }))} /></div>
                </div>
                <div className="space-y-2"><Label>Types de cuisine (séparés par des virgules)</Label><Input value={editProfile.cuisine_types} onChange={e => setEditProfile(p => ({ ...p, cuisine_types: e.target.value }))} placeholder="Française, Italienne, Fusion..." /></div>
                <div className="space-y-2"><Label>Formation</Label><Textarea value={editProfile.training} onChange={e => setEditProfile(p => ({ ...p, training: e.target.value }))} /></div>
                <div className="space-y-2"><Label>Bio</Label><Textarea value={editBio} onChange={e => setEditBio(e.target.value)} placeholder="Parlez de vous..." rows={4} /></div>
                <div className="space-y-2"><Label>Rayon de déplacement (km)</Label><Input type="number" value={editProfile.travel_radius_km} onChange={e => setEditProfile(p => ({ ...p, travel_radius_km: parseInt(e.target.value) }))} /></div>
                <Button onClick={handleSaveProfile} className="bg-accent text-accent-foreground hover:bg-terracotta-dark rounded-lg">
                  Enregistrer
                </Button>
              </div>
            </div>
          )}

          {/* Messages */}
          {tab === "messages" && (
            <div>
              <h1 className="font-serif text-3xl font-bold text-foreground mb-6">Messages</h1>
              <div className="bg-card rounded-xl border border-border p-12 text-center">
                <MessageSquare size={40} className="mx-auto text-muted-foreground/30 mb-4" />
                <p className="text-muted-foreground">Aucun message pour le moment.</p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default ChefDashboard;

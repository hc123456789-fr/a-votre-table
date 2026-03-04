import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
const sb = supabase as any;
import { useAuth } from "@/contexts/AuthContext";
import { Calendar, MessageSquare, Heart, Settings, Clock, Star, MapPin, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";

const tabs = [
  { key: "bookings", label: "Réservations", icon: Calendar },
  { key: "messages", label: "Messages", icon: MessageSquare },
  { key: "favorites", label: "Favoris", icon: Heart },
  { key: "settings", label: "Profil", icon: Settings },
];

const statusLabels: Record<string, { label: string; color: string }> = {
  pending: { label: "En attente", color: "bg-yellow-100 text-yellow-800" },
  accepted: { label: "Accepté", color: "bg-blue-100 text-blue-800" },
  declined: { label: "Refusé", color: "bg-red-100 text-red-800" },
  paid: { label: "Confirmé", color: "bg-accent/10 text-accent" },
  completed: { label: "Terminé", color: "bg-primary/10 text-primary" },
  cancelled: { label: "Annulé", color: "bg-muted text-muted-foreground" },
  refunded: { label: "Remboursé", color: "bg-muted text-muted-foreground" },
};

const ClientDashboard = () => {
  const { user, profile } = useAuth();
  const [tab, setTab] = useState("bookings");
  const [bookings, setBookings] = useState<any[]>([]);
  const [favorites, setFavorites] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchBookings();
      fetchFavorites();
    }
  }, [user]);

  const fetchBookings = async () => {
    const { data } = await sb
      .from("bookings")
      .select("*")
      .eq("client_id", user!.id)
      .order("date", { ascending: false });
    setBookings(data || []);
    setLoading(false);
  };

  const fetchFavorites = async () => {
    const { data } = await sb
      .from("favorites")
      .select("*, chef_profiles:chef_id(user_id, specialty, tagline, location, price_from)")
      .eq("user_id", user!.id);
    setFavorites(data || []);
  };

  const upcoming = bookings.filter(b => ["pending", "accepted", "paid"].includes(b.status));
  const past = bookings.filter(b => ["completed", "cancelled", "refunded", "declined"].includes(b.status));

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-20 flex">
        {/* Sidebar */}
        <aside className="hidden lg:block w-64 min-h-screen bg-card border-r border-border p-6 pt-8">
          <div className="mb-8">
            <p className="font-serif font-bold text-foreground text-lg">{profile?.full_name || "Mon espace"}</p>
            <p className="text-xs text-muted-foreground mt-1">Espace client</p>
          </div>
          <nav className="space-y-1">
            {tabs.map(t => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                  tab === t.key ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"
                }`}
              >
                <t.icon size={18} /> {t.label}
              </button>
            ))}
          </nav>
        </aside>

        {/* Mobile tabs */}
        <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border flex z-40">
          {tabs.map(t => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex-1 flex flex-col items-center gap-1 py-3 text-xs font-medium ${
                tab === t.key ? "text-accent" : "text-muted-foreground"
              }`}
            >
              <t.icon size={18} /> {t.label}
            </button>
          ))}
        </div>

        {/* Main content */}
        <main className="flex-1 p-6 lg:p-10 pb-24 lg:pb-10">
          {tab === "bookings" && (
            <div className="space-y-8">
              <h1 className="font-serif text-3xl font-bold text-foreground">Mes réservations</h1>

              {/* Upcoming */}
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
                      <div key={b.id} className="bg-card rounded-xl border border-border p-5 flex items-center justify-between">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${statusLabels[b.status]?.color}`}>
                              {statusLabels[b.status]?.label}
                            </span>
                          </div>
                          <p className="font-serif font-bold text-foreground">
                            {new Date(b.date).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "long" })}
                          </p>
                          <p className="text-sm text-muted-foreground">{b.guest_count} invités · {b.occasion || "Dîner"}</p>
                        </div>
                        <div className="text-right">
                          {b.budget_per_person && (
                            <p className="text-sm font-semibold text-foreground">{Number(b.budget_per_person)}€/pers.</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Past */}
              {past.length > 0 && (
                <div>
                  <h2 className="font-semibold text-foreground mb-4">Passées</h2>
                  <div className="space-y-3">
                    {past.map(b => (
                      <div key={b.id} className="bg-card rounded-xl border border-border p-5 flex items-center justify-between opacity-75">
                        <div>
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${statusLabels[b.status]?.color}`}>
                            {statusLabels[b.status]?.label}
                          </span>
                          <p className="font-serif font-bold text-foreground mt-1">
                            {new Date(b.date).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === "messages" && (
            <div>
              <h1 className="font-serif text-3xl font-bold text-foreground mb-6">Messages</h1>
              <div className="bg-card rounded-xl border border-border p-12 text-center">
                <MessageSquare size={40} className="mx-auto text-muted-foreground/30 mb-4" />
                <p className="text-muted-foreground">Aucun message pour le moment.</p>
                <p className="text-sm text-muted-foreground mt-1">Vos conversations avec les chefs apparaîtront ici.</p>
              </div>
            </div>
          )}

          {tab === "favorites" && (
            <div>
              <h1 className="font-serif text-3xl font-bold text-foreground mb-6">Mes favoris</h1>
              {favorites.length === 0 ? (
                <div className="bg-card rounded-xl border border-border p-12 text-center">
                  <Heart size={40} className="mx-auto text-muted-foreground/30 mb-4" />
                  <p className="text-muted-foreground">Aucun chef en favoris.</p>
                  <Link to="/chefs" className="inline-flex items-center gap-2 text-accent font-semibold text-sm mt-3">
                    Découvrir les chefs <ArrowRight size={14} />
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {favorites.map(f => (
                    <Link key={f.id} to={`/chefs/${f.chef_id}`} className="bg-card rounded-xl border border-border p-5 hover:shadow-card transition-all">
                      <p className="font-serif font-bold text-foreground">{(f as any).chef_profiles?.tagline || "Chef"}</p>
                      <p className="text-sm text-muted-foreground mt-1">{(f as any).chef_profiles?.location}</p>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === "settings" && (
            <div>
              <h1 className="font-serif text-3xl font-bold text-foreground mb-6">Mon profil</h1>
              <div className="bg-card rounded-xl border border-border p-6 space-y-4">
                <div>
                  <label className="text-sm text-muted-foreground">Nom</label>
                  <p className="font-semibold text-foreground">{profile?.full_name || "—"}</p>
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">Email</label>
                  <p className="font-semibold text-foreground">{user?.email}</p>
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">Téléphone</label>
                  <p className="font-semibold text-foreground">{profile?.phone || "—"}</p>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default ClientDashboard;

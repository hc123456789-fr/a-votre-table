import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Calendar, MessageSquare, Heart, Settings, Clock, ArrowRight, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import Navbar from "@/components/Navbar";
import ChatPanel from "@/components/ChatPanel";

const sb = supabase as any;

const tabs = [
  { key: "bookings", label: "Réservations", icon: Calendar },
  { key: "messages", label: "Messages", icon: MessageSquare },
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
  const { toast } = useToast();
  const [tab, setTab] = useState("bookings");
  const [bookings, setBookings] = useState<any[]>([]);
  const [conversations, setConversations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Profile edit
  const [editName, setEditName] = useState(profile?.full_name || "");
  const [editPhone, setEditPhone] = useState(profile?.phone || "");
  const [editBio, setEditBio] = useState(profile?.bio || "");

  useEffect(() => {
    if (user) fetchAll();
  }, [user]);

  useEffect(() => {
    setEditName(profile?.full_name || "");
    setEditPhone(profile?.phone || "");
    setEditBio(profile?.bio || "");
  }, [profile]);

  const fetchAll = async () => {
    const [bookingRes, msgRes] = await Promise.all([
      sb.from("bookings").select("*").eq("client_id", user!.id).order("event_date", { ascending: false }),
      sb.from("messages").select("*").or(`sender_id.eq.${user!.id},receiver_id.eq.${user!.id}`).order("created_at", { ascending: false }).limit(50),
    ]);
    setBookings(bookingRes.data || []);
    
    // Group messages by conversation partner
    const msgs = msgRes.data || [];
    const partners = new Map<string, any>();
    msgs.forEach((m: any) => {
      const partnerId = m.sender_id === user!.id ? m.receiver_id : m.sender_id;
      if (!partners.has(partnerId)) {
        partners.set(partnerId, { partnerId, lastMessage: m, unread: 0 });
      }
      if (!m.read && m.receiver_id === user!.id) {
        partners.get(partnerId)!.unread++;
      }
    });
    setConversations(Array.from(partners.values()));
    setLoading(false);
  };

  const handleSaveProfile = async () => {
    await supabase.from("profiles").update({
      full_name: editName,
      phone: editPhone,
      bio: editBio,
    }).eq("user_id", user!.id);
    toast({ title: "Profil mis à jour !" });
  };

  const upcoming = bookings.filter(b => ["pending", "accepted", "paid"].includes(b.status));
  const past = bookings.filter(b => ["completed", "cancelled", "refunded", "declined"].includes(b.status));

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-20 flex">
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
                      <div key={b.id} className="bg-card rounded-xl border border-border p-5 flex items-center justify-between">
                        <div>
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${statusLabels[b.status]?.color}`}>
                            {statusLabels[b.status]?.label}
                          </span>
                          <p className="font-serif font-bold text-foreground mt-1">
                            {new Date(b.event_date).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "long" })}
                          </p>
                          <p className="text-sm text-muted-foreground">{b.guests} invités · {b.occasion || "Dîner"}</p>
                        </div>
                        <div className="text-right">
                          {b.amount && <p className="text-sm font-semibold text-foreground">{Number(b.amount)}€</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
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
                            {new Date(b.event_date).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}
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
              {conversations.length === 0 ? (
                <div className="bg-card rounded-xl border border-border p-12 text-center">
                  <MessageSquare size={40} className="mx-auto text-muted-foreground/30 mb-4" />
                  <p className="text-muted-foreground">Aucun message pour le moment.</p>
                  <p className="text-sm text-muted-foreground mt-1">Vos conversations avec les chefs apparaîtront ici.</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {conversations.map(c => (
                    <div key={c.partnerId} className="bg-card rounded-xl border border-border p-4 flex items-center justify-between hover:bg-muted/30 transition-colors cursor-pointer">
                      <div>
                        <p className="font-semibold text-foreground text-sm">{c.lastMessage.content?.substring(0, 60)}...</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {new Date(c.lastMessage.created_at).toLocaleDateString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                        </p>
                      </div>
                      {c.unread > 0 && (
                        <span className="bg-accent text-accent-foreground text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">{c.unread}</span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === "settings" && (
            <div className="max-w-2xl">
              <h1 className="font-serif text-3xl font-bold text-foreground mb-6">Mon profil</h1>
              <div className="bg-card rounded-xl border border-border p-6 space-y-4">
                <div className="space-y-2">
                  <Label>Nom complet</Label>
                  <Input value={editName} onChange={e => setEditName(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input value={user?.email || ""} disabled className="bg-muted" />
                </div>
                <div className="space-y-2">
                  <Label>Téléphone</Label>
                  <Input value={editPhone} onChange={e => setEditPhone(e.target.value)} placeholder="+33 6 12 34 56 78" />
                </div>
                <div className="space-y-2">
                  <Label>Bio</Label>
                  <Textarea value={editBio} onChange={e => setEditBio(e.target.value)} placeholder="Quelques mots sur vous..." rows={3} />
                </div>
                <Button onClick={handleSaveProfile} className="bg-accent text-accent-foreground hover:bg-terracotta-dark rounded-lg">
                  Enregistrer
                </Button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default ClientDashboard;

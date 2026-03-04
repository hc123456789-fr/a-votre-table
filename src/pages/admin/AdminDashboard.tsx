import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
const sb = supabase as any;
import { useAuth } from "@/contexts/AuthContext";
import { Users, Calendar, Euro, Shield, FileCheck, AlertTriangle, BarChart3, Check, X, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import Navbar from "@/components/Navbar";

const tabs = [
  { key: "verifications", label: "Vérifications", icon: FileCheck },
  { key: "users", label: "Utilisateurs", icon: Users },
  { key: "bookings", label: "Réservations", icon: Calendar },
  { key: "transactions", label: "Transactions", icon: Euro },
  { key: "analytics", label: "Analytiques", icon: BarChart3 },
];

const AdminDashboard = () => {
  const { profile } = useAuth();
  const { toast } = useToast();
  const [tab, setTab] = useState("verifications");
  const [documents, setDocuments] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [stats, setStats] = useState({ totalUsers: 0, totalBookings: 0, totalChefs: 0, totalExtras: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    const [docRes, profileRes, bookingRes, roleRes] = await Promise.all([
      supabase.from("documents").select("*").order("created_at", { ascending: false }),
      supabase.from("profiles").select("*").order("created_at", { ascending: false }).limit(100),
      sb.from("bookings").select("*").order("created_at", { ascending: false }).limit(100),
      supabase.from("user_roles").select("role"),
    ]);
    setDocuments(docRes.data || []);
    setUsers(profileRes.data || []);
    setBookings(bookingRes.data || []);
    const roles = roleRes.data || [];
    setStats({
      totalUsers: profileRes.data?.length || 0,
      totalBookings: bookingRes.data?.length || 0,
      totalChefs: roles.filter((r: any) => r.role === "chef").length,
      totalExtras: roles.filter((r: any) => r.role === "extra").length,
    });
    setLoading(false);
  };

  const handleDocAction = async (docId: string, status: "approved" | "rejected") => {
    await supabase.from("documents").update({ status }).eq("id", docId);
    toast({ title: status === "approved" ? "Document approuvé" : "Document rejeté" });
    fetchAll();
  };

  const pendingDocs = documents.filter(d => d.status === "pending");

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-20 flex">
        <aside className="hidden lg:block w-64 min-h-screen bg-card border-r border-border p-6 pt-8">
          <div className="mb-8">
            <p className="font-serif font-bold text-foreground text-lg">Administration</p>
            <p className="text-xs text-muted-foreground mt-1">{profile?.full_name}</p>
          </div>
          <nav className="space-y-1">
            {tabs.map(t => (
              <button key={t.key} onClick={() => setTab(t.key)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                  tab === t.key ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"
                }`}>
                <t.icon size={18} /> {t.label}
                {t.key === "verifications" && pendingDocs.length > 0 && (
                  <span className="ml-auto bg-accent text-accent-foreground text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">{pendingDocs.length}</span>
                )}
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
          {/* Analytics */}
          {tab === "analytics" && (
            <div className="space-y-6">
              <h1 className="font-serif text-3xl font-bold text-foreground">Tableau de bord</h1>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-card rounded-xl border border-border p-6 text-center">
                  <p className="text-3xl font-bold text-accent">{stats.totalUsers}</p>
                  <p className="text-sm text-muted-foreground mt-1">Utilisateurs</p>
                </div>
                <div className="bg-card rounded-xl border border-border p-6 text-center">
                  <p className="text-3xl font-bold text-foreground">{stats.totalChefs}</p>
                  <p className="text-sm text-muted-foreground mt-1">Chefs</p>
                </div>
                <div className="bg-card rounded-xl border border-border p-6 text-center">
                  <p className="text-3xl font-bold text-foreground">{stats.totalExtras}</p>
                  <p className="text-sm text-muted-foreground mt-1">Extras</p>
                </div>
                <div className="bg-card rounded-xl border border-border p-6 text-center">
                  <p className="text-3xl font-bold text-foreground">{stats.totalBookings}</p>
                  <p className="text-sm text-muted-foreground mt-1">Réservations</p>
                </div>
              </div>
            </div>
          )}

          {/* Verifications */}
          {tab === "verifications" && (
            <div className="space-y-6">
              <h1 className="font-serif text-3xl font-bold text-foreground">Vérifications en attente</h1>
              {pendingDocs.length === 0 ? (
                <div className="bg-card rounded-xl border border-border p-12 text-center">
                  <FileCheck size={40} className="mx-auto text-muted-foreground/30 mb-4" />
                  <p className="text-muted-foreground">Aucun document en attente.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {pendingDocs.map(doc => (
                    <div key={doc.id} className="bg-card rounded-xl border border-border p-5 flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-foreground">{doc.type}</p>
                        <p className="text-sm text-muted-foreground">Envoyé le {new Date(doc.created_at).toLocaleDateString("fr-FR")}</p>
                        <a href={doc.file_url} target="_blank" rel="noopener noreferrer" className="text-sm text-accent hover:underline flex items-center gap-1 mt-1">
                          <Eye size={14} /> Voir le document
                        </a>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => handleDocAction(doc.id, "approved")} className="bg-accent text-accent-foreground hover:bg-terracotta-dark rounded-lg">
                          <Check size={14} className="mr-1" /> Approuver
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => handleDocAction(doc.id, "rejected")} className="rounded-lg">
                          <X size={14} className="mr-1" /> Rejeter
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Users */}
          {tab === "users" && (
            <div className="space-y-6">
              <h1 className="font-serif text-3xl font-bold text-foreground">Utilisateurs</h1>
              <div className="bg-card rounded-xl border border-border overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted">
                      <th className="text-left p-4 font-semibold text-foreground">Nom</th>
                      <th className="text-left p-4 font-semibold text-foreground">Lieu</th>
                      <th className="text-left p-4 font-semibold text-foreground">Vérifié</th>
                      <th className="text-left p-4 font-semibold text-foreground">Inscrit le</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(u => (
                      <tr key={u.id} className="border-b border-border hover:bg-muted/50">
                        <td className="p-4 font-medium text-foreground">{u.full_name || "—"}</td>
                        <td className="p-4 text-muted-foreground">{u.location || "—"}</td>
                        <td className="p-4">{u.verified ? <Check size={14} className="text-accent" /> : <span className="text-muted-foreground">—</span>}</td>
                        <td className="p-4 text-muted-foreground">{new Date(u.created_at).toLocaleDateString("fr-FR")}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Bookings */}
          {tab === "bookings" && (
            <div className="space-y-6">
              <h1 className="font-serif text-3xl font-bold text-foreground">Réservations</h1>
              <div className="space-y-3">
                {bookings.map(b => (
                  <div key={b.id} className="bg-card rounded-xl border border-border p-5 flex items-center justify-between">
                    <div>
                      <p className="font-serif font-bold text-foreground">
                        {new Date(b.date).toLocaleDateString("fr-FR")}
                      </p>
                      <p className="text-sm text-muted-foreground">{b.guest_count} invités · {b.status}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      b.status === "completed" ? "bg-primary/10 text-primary" :
                      b.status === "pending" ? "bg-yellow-100 text-yellow-800" :
                      "bg-muted text-muted-foreground"
                    }`}>{b.status}</span>
                  </div>
                ))}
                {bookings.length === 0 && <p className="text-muted-foreground text-center py-12">Aucune réservation.</p>}
              </div>
            </div>
          )}

          {/* Transactions */}
          {tab === "transactions" && (
            <div className="space-y-6">
              <h1 className="font-serif text-3xl font-bold text-foreground">Transactions</h1>
              <div className="bg-card rounded-xl border border-border p-12 text-center">
                <Euro size={40} className="mx-auto text-muted-foreground/30 mb-4" />
                <p className="text-muted-foreground">Les transactions Stripe apparaîtront ici après l'intégration.</p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;

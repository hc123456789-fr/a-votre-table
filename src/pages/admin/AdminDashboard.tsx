import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import {
  Users, Calendar, Euro, Shield, FileCheck, BarChart3, Check, X, Eye,
  Briefcase, MessageSquare, Bell, ClipboardList, TrendingUp, AlertTriangle,
  Download, ChevronDown, RefreshCw, Sparkles
} from "lucide-react";
import ProjectRequestsAdmin, { useProjectRequests } from "@/components/admin/ProjectRequestsAdmin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import Navbar from "@/components/Navbar";

const sb = supabase as any;

const tabs = [
  { key: "analytics", label: "Dashboard", icon: BarChart3 },
  { key: "verifications", label: "Vérifications", icon: FileCheck },
  { key: "users", label: "Utilisateurs", icon: Users },
  { key: "bookings", label: "Réservations", icon: Calendar },
  { key: "projects", label: "Sur mesure", icon: Sparkles },
  { key: "jobs", label: "Extras", icon: Briefcase },
  { key: "transactions", label: "Finances", icon: Euro },
  { key: "notifications", label: "Alertes", icon: Bell },
  { key: "logs", label: "Logs", icon: ClipboardList },
];

const bookingStatusLabels: Record<string, { label: string; color: string }> = {
  pending: { label: "En attente", color: "bg-yellow-100 text-yellow-800" },
  accepted: { label: "Accepté", color: "bg-blue-100 text-blue-800" },
  declined: { label: "Refusé", color: "bg-red-100 text-red-800" },
  paid: { label: "Payé", color: "bg-accent/10 text-accent" },
  completed: { label: "Terminé", color: "bg-primary/10 text-primary" },
  cancelled: { label: "Annulé", color: "bg-muted text-muted-foreground" },
  refunded: { label: "Remboursé", color: "bg-muted text-muted-foreground" },
};

const AdminDashboard = () => {
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const [tab, setTab] = useState("analytics");
  const [documents, setDocuments] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [jobPostings, setJobPostings] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [adminLogs, setAdminLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { data: projectRequests } = useProjectRequests();
  const newProjectRequests = (projectRequests ?? []).filter(r => r.statut === "nouveau").length;

  // Filters
  const [userRoleFilter, setUserRoleFilter] = useState("all");
  const [bookingStatusFilter, setBookingStatusFilter] = useState("all");
  const [jobStatusFilter, setJobStatusFilter] = useState("all");

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    setLoading(true);
    const [docRes, profileRes, roleRes, bookingRes, jobRes, appRes, txRes, notifRes, logRes] = await Promise.all([
      supabase.from("documents").select("*").order("created_at", { ascending: false }),
      supabase.from("profiles").select("id, user_id, full_name, avatar_url, bio, location, created_at, updated_at").order("created_at", { ascending: false }).limit(500),
      supabase.from("user_roles").select("*"),
      sb.from("bookings").select("*").order("created_at", { ascending: false }).limit(200),
      sb.from("job_postings").select("*").order("created_at", { ascending: false }).limit(200),
      sb.from("applications").select("*").order("created_at", { ascending: false }).limit(200),
      sb.from("transactions").select("*").order("created_at", { ascending: false }).limit(200),
      sb.from("notifications").select("*").eq("user_id", user!.id).order("created_at", { ascending: false }).limit(50),
      sb.from("admin_logs").select("*").order("created_at", { ascending: false }).limit(100),
    ]);
    setDocuments(docRes.data || []);
    setUsers(profileRes.data || []);
    setRoles(roleRes.data || []);
    setBookings(bookingRes.data || []);
    setJobPostings(jobRes.data || []);
    setApplications(appRes.data || []);
    setTransactions(txRes.data || []);
    setNotifications(notifRes.data || []);
    setAdminLogs(logRes.data || []);
    setLoading(false);
  };

  const getUserRoles = (userId: string) => {
    return roles.filter(r => r.user_id === userId).map(r => r.role);
  };

  const logAction = async (action: string, targetId?: string, targetTable?: string, details?: any) => {
    await sb.from("admin_logs").insert({
      admin_id: user!.id,
      action,
      target_id: targetId,
      target_table: targetTable,
      details: details || {},
    });
  };

  const handleDocAction = async (docId: string, status: "approved" | "rejected") => {
    await supabase.from("documents").update({ status }).eq("id", docId);
    await logAction(`document_${status}`, docId, "documents");
    toast({ title: status === "approved" ? "Document approuvé" : "Document rejeté" });
    fetchAll();
  };

  const handleBookingStatus = async (bookingId: string, status: string) => {
    await sb.from("bookings").update({ status }).eq("id", bookingId);
    await logAction(`booking_${status}`, bookingId, "bookings");
    toast({ title: `Réservation marquée : ${bookingStatusLabels[status]?.label || status}` });
    fetchAll();
  };

  // Stats
  const totalUsers = users.length;
  const totalChefs = roles.filter(r => r.role === "chef").length;
  const totalExtras = roles.filter(r => r.role === "extra").length;
  const totalClients = roles.filter(r => r.role === "client").length;
  const totalBookings = bookings.length;
  const pendingBookings = bookings.filter(b => b.status === "pending").length;
  const completedBookings = bookings.filter(b => b.status === "completed").length;
  const totalRevenue = bookings.filter(b => ["completed", "paid"].includes(b.status)).reduce((s, b) => s + (Number(b.amount) || 0), 0);
  const totalCommission = bookings.filter(b => ["completed", "paid"].includes(b.status)).reduce((s, b) => s + (Number(b.commission) || 0), 0);
  const openJobs = jobPostings.filter(j => j.status === "open").length;
  const filledJobs = jobPostings.filter(j => j.status === "filled").length;
  const pendingDocs = documents.filter(d => d.status === "pending");

  // Filtered data
  const filteredUsers = userRoleFilter === "all" ? users : users.filter(u => getUserRoles(u.user_id).includes(userRoleFilter));
  const filteredBookings = bookingStatusFilter === "all" ? bookings : bookings.filter(b => b.status === bookingStatusFilter);
  const filteredJobs = jobStatusFilter === "all" ? jobPostings : jobPostings.filter(j => j.status === jobStatusFilter);

  // Recent registrations (last 7 days)
  const recentUsers = users.filter(u => {
    const d = new Date(u.created_at);
    const week = new Date(); week.setDate(week.getDate() - 7);
    return d >= week;
  });

  const exportCSV = (data: any[], filename: string) => {
    if (data.length === 0) return;
    const headers = Object.keys(data[0]);
    const csv = [headers.join(","), ...data.map(row => headers.map(h => JSON.stringify(row[h] ?? "")).join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `${filename}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-20 flex">
        {/* Sidebar */}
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
                {t.key === "projects" && newProjectRequests > 0 && (
                  <span className="ml-auto bg-accent text-accent-foreground text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">{newProjectRequests}</span>
                )}
                {t.key === "bookings" && pendingBookings > 0 && (
                  <span className="ml-auto bg-yellow-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">{pendingBookings}</span>
                )}
              </button>
            ))}
          </nav>
          <div className="mt-8 pt-6 border-t border-border">
            <Button variant="outline" size="sm" onClick={fetchAll} className="w-full gap-2">
              <RefreshCw size={14} /> Actualiser
            </Button>
          </div>
        </aside>

        {/* Mobile tabs */}
        <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border flex z-40 overflow-x-auto">
          {tabs.slice(0, 5).map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`flex-1 flex flex-col items-center gap-1 py-3 text-xs font-medium ${tab === t.key ? "text-accent" : "text-muted-foreground"}`}>
              <t.icon size={18} /> {t.label}
            </button>
          ))}
        </div>

        <main className="flex-1 p-6 lg:p-10 pb-24 lg:pb-10">
          {/* ===== ANALYTICS ===== */}
          {tab === "analytics" && (
            <div className="space-y-8">
              <div className="flex items-center justify-between">
                <h1 className="font-serif text-3xl font-bold text-foreground">Tableau de bord</h1>
                <p className="text-sm text-muted-foreground">{new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p>
              </div>

              {/* KPI Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-card rounded-xl border border-border p-5">
                  <div className="flex items-center gap-2 mb-2"><Users size={16} className="text-muted-foreground" /><span className="text-xs text-muted-foreground">Utilisateurs</span></div>
                  <p className="text-3xl font-bold text-foreground">{totalUsers}</p>
                  <p className="text-xs text-muted-foreground mt-1">+{recentUsers.length} cette semaine</p>
                </div>
                <div className="bg-card rounded-xl border border-border p-5">
                  <div className="flex items-center gap-2 mb-2"><Calendar size={16} className="text-muted-foreground" /><span className="text-xs text-muted-foreground">Réservations</span></div>
                  <p className="text-3xl font-bold text-foreground">{totalBookings}</p>
                  <p className="text-xs text-muted-foreground mt-1">{pendingBookings} en attente</p>
                </div>
                <div className="bg-card rounded-xl border border-border p-5">
                  <div className="flex items-center gap-2 mb-2"><Euro size={16} className="text-muted-foreground" /><span className="text-xs text-muted-foreground">Revenue total</span></div>
                  <p className="text-3xl font-bold text-accent">{totalRevenue}€</p>
                  <p className="text-xs text-muted-foreground mt-1">{totalCommission}€ commissions</p>
                </div>
                <div className="bg-card rounded-xl border border-border p-5">
                  <div className="flex items-center gap-2 mb-2"><Briefcase size={16} className="text-muted-foreground" /><span className="text-xs text-muted-foreground">Offres extras</span></div>
                  <p className="text-3xl font-bold text-foreground">{jobPostings.length}</p>
                  <p className="text-xs text-muted-foreground mt-1">{openJobs} ouvertes · {filledJobs} pourvues</p>
                </div>
              </div>

              {/* Breakdown cards */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className="bg-card rounded-xl border border-border p-5">
                  <h3 className="font-semibold text-foreground mb-3">Utilisateurs par rôle</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm"><span className="text-muted-foreground">Clients</span><span className="font-semibold text-foreground">{totalClients}</span></div>
                    <div className="flex justify-between text-sm"><span className="text-muted-foreground">Chefs</span><span className="font-semibold text-foreground">{totalChefs}</span></div>
                    <div className="flex justify-between text-sm"><span className="text-muted-foreground">Extras</span><span className="font-semibold text-foreground">{totalExtras}</span></div>
                  </div>
                </div>
                <div className="bg-card rounded-xl border border-border p-5">
                  <h3 className="font-semibold text-foreground mb-3">Réservations par statut</h3>
                  <div className="space-y-2">
                    {Object.entries(bookingStatusLabels).map(([key, val]) => {
                      const count = bookings.filter(b => b.status === key).length;
                      if (count === 0) return null;
                      return (
                        <div key={key} className="flex justify-between text-sm">
                          <span className="text-muted-foreground">{val.label}</span>
                          <span className="font-semibold text-foreground">{count}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
                <div className="bg-card rounded-xl border border-border p-5">
                  <h3 className="font-semibold text-foreground mb-3">Extras - KPIs</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm"><span className="text-muted-foreground">Candidatures</span><span className="font-semibold text-foreground">{applications.length}</span></div>
                    <div className="flex justify-between text-sm"><span className="text-muted-foreground">Acceptées</span><span className="font-semibold text-foreground">{applications.filter(a => a.status === "accepted").length}</span></div>
                    <div className="flex justify-between text-sm"><span className="text-muted-foreground">Taux remplissage</span>
                      <span className="font-semibold text-foreground">
                        {jobPostings.length > 0 ? Math.round((filledJobs / jobPostings.length) * 100) : 0}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Pending actions */}
              {(pendingDocs.length > 0 || pendingBookings > 0) && (
                <div className="bg-accent/5 rounded-xl border border-accent/20 p-5">
                  <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2"><AlertTriangle size={16} className="text-accent" /> Actions requises</h3>
                  <div className="space-y-2">
                    {pendingDocs.length > 0 && (
                      <button onClick={() => setTab("verifications")} className="text-sm text-accent hover:underline">
                        {pendingDocs.length} document(s) en attente de vérification
                      </button>
                    )}
                    {pendingBookings > 0 && (
                      <button onClick={() => setTab("bookings")} className="text-sm text-accent hover:underline block">
                        {pendingBookings} réservation(s) en attente
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ===== VERIFICATIONS ===== */}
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

          {/* ===== USERS ===== */}
          {tab === "users" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <h1 className="font-serif text-3xl font-bold text-foreground">Utilisateurs ({filteredUsers.length})</h1>
                <div className="flex gap-3">
                  <select value={userRoleFilter} onChange={e => setUserRoleFilter(e.target.value)} className="text-sm border border-input bg-background rounded-lg px-3 py-2">
                    <option value="all">Tous les rôles</option>
                    <option value="client">Clients</option>
                    <option value="chef">Chefs</option>
                    <option value="extra">Extras</option>
                    <option value="admin">Admins</option>
                  </select>
                  <Button variant="outline" size="sm" onClick={() => exportCSV(filteredUsers, "users")} className="gap-2">
                    <Download size={14} /> CSV
                  </Button>
                </div>
              </div>
              <div className="bg-card rounded-xl border border-border overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted">
                      <th className="text-left p-4 font-semibold text-foreground">Nom</th>
                      <th className="text-left p-4 font-semibold text-foreground">Rôle(s)</th>
                      <th className="text-left p-4 font-semibold text-foreground">Lieu</th>
                      <th className="text-left p-4 font-semibold text-foreground">Vérifié</th>
                      <th className="text-left p-4 font-semibold text-foreground">Inscrit le</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map(u => {
                      const uRoles = getUserRoles(u.user_id);
                      return (
                        <tr key={u.id} className="border-b border-border hover:bg-muted/50">
                          <td className="p-4 font-medium text-foreground">{u.full_name || "—"}</td>
                          <td className="p-4">
                            <div className="flex gap-1 flex-wrap">
                              {uRoles.map(r => (
                                <span key={r} className={`px-2 py-0.5 rounded text-xs font-semibold ${
                                  r === "chef" ? "bg-accent/10 text-accent" :
                                  r === "extra" ? "bg-blue-100 text-blue-800" :
                                  r === "admin" ? "bg-red-100 text-red-800" :
                                  "bg-muted text-muted-foreground"
                                }`}>{r}</span>
                              ))}
                              {uRoles.length === 0 && <span className="text-muted-foreground text-xs">—</span>}
                            </div>
                          </td>
                          <td className="p-4 text-muted-foreground">{u.location || "—"}</td>
                          <td className="p-4">{u.verified ? <Check size={14} className="text-accent" /> : <span className="text-muted-foreground text-xs">Non</span>}</td>
                          <td className="p-4 text-muted-foreground">{new Date(u.created_at).toLocaleDateString("fr-FR")}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ===== BOOKINGS ===== */}
          {tab === "bookings" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <h1 className="font-serif text-3xl font-bold text-foreground">Réservations ({filteredBookings.length})</h1>
                <div className="flex gap-3">
                  <select value={bookingStatusFilter} onChange={e => setBookingStatusFilter(e.target.value)} className="text-sm border border-input bg-background rounded-lg px-3 py-2">
                    <option value="all">Tous les statuts</option>
                    {Object.entries(bookingStatusLabels).map(([k, v]) => (
                      <option key={k} value={k}>{v.label}</option>
                    ))}
                  </select>
                  <Button variant="outline" size="sm" onClick={() => exportCSV(filteredBookings, "bookings")} className="gap-2">
                    <Download size={14} /> CSV
                  </Button>
                </div>
              </div>
              <div className="space-y-3">
                {filteredBookings.length === 0 ? (
                  <p className="text-muted-foreground text-center py-12">Aucune réservation.</p>
                ) : (
                  filteredBookings.map(b => (
                    <div key={b.id} className="bg-card rounded-xl border border-border p-5">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${bookingStatusLabels[b.status]?.color}`}>
                            {bookingStatusLabels[b.status]?.label}
                          </span>
                          <p className="font-serif font-bold text-foreground mt-1">
                            {new Date(b.event_date).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "long" })}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {b.guests} invités · {b.occasion || "Dîner"}
                            {b.amount && ` · ${Number(b.amount)}€`}
                          </p>
                          {b.address_text && <p className="text-xs text-muted-foreground mt-1">📍 {b.address_text}</p>}
                        </div>
                        <div className="flex gap-2">
                          {b.status === "pending" && (
                            <>
                              <Button size="sm" variant="outline" onClick={() => handleBookingStatus(b.id, "cancelled")} className="rounded-lg text-xs">Annuler</Button>
                            </>
                          )}
                          {b.status === "paid" && (
                            <Button size="sm" variant="outline" onClick={() => handleBookingStatus(b.id, "completed")} className="rounded-lg text-xs">Marquer terminé</Button>
                          )}
                          {["paid", "completed"].includes(b.status) && (
                            <Button size="sm" variant="outline" onClick={() => handleBookingStatus(b.id, "refunded")} className="rounded-lg text-xs">Rembourser</Button>
                          )}
                        </div>
                      </div>
                      <p className="text-[10px] text-muted-foreground">ID: {b.id.substring(0, 8)}... · Créé le {new Date(b.created_at).toLocaleDateString("fr-FR")}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* ===== PROJETS SUR MESURE ===== */}
          {tab === "projects" && (
            <ProjectRequestsAdmin onLog={(action, id, details) => logAction(action, id, "project_requests", details)} />
          )}

          {/* ===== JOBS ===== */}
          {tab === "jobs" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <h1 className="font-serif text-3xl font-bold text-foreground">Offres d'extras ({filteredJobs.length})</h1>
                <select value={jobStatusFilter} onChange={e => setJobStatusFilter(e.target.value)} className="text-sm border border-input bg-background rounded-lg px-3 py-2">
                  <option value="all">Tous les statuts</option>
                  <option value="open">Ouvert</option>
                  <option value="filled">Pourvu</option>
                  <option value="cancelled">Annulé</option>
                  <option value="completed">Terminé</option>
                </select>
              </div>
              {filteredJobs.length === 0 ? (
                <p className="text-muted-foreground text-center py-12">Aucune offre.</p>
              ) : (
                <div className="space-y-3">
                  {filteredJobs.map(j => {
                    const jobApps = applications.filter(a => a.job_id === j.id);
                    return (
                      <div key={j.id} className="bg-card rounded-xl border border-border p-5">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-serif font-bold text-foreground">{j.title}</p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(j.event_date).toLocaleDateString("fr-FR")} · {j.role} · {j.location} · {Number(j.pay_rate)}€/h
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {j.filled_spots}/{j.spots} postes · {jobApps.length} candidature(s) · {jobApps.filter(a => a.status === "accepted").length} acceptée(s)
                            </p>
                          </div>
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            j.status === "open" ? "bg-accent/10 text-accent" :
                            j.status === "filled" ? "bg-primary/10 text-primary" :
                            "bg-muted text-muted-foreground"
                          }`}>
                            {j.status === "open" ? "Ouvert" : j.status === "filled" ? "Pourvu" : j.status}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ===== TRANSACTIONS ===== */}
          {tab === "transactions" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h1 className="font-serif text-3xl font-bold text-foreground">Finances</h1>
                <Button variant="outline" size="sm" onClick={() => exportCSV(transactions, "transactions")} className="gap-2">
                  <Download size={14} /> Export CSV
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-card rounded-xl border border-border p-5 text-center">
                  <p className="text-3xl font-bold text-accent">{totalRevenue}€</p>
                  <p className="text-sm text-muted-foreground mt-1">Revenue total</p>
                </div>
                <div className="bg-card rounded-xl border border-border p-5 text-center">
                  <p className="text-3xl font-bold text-foreground">{totalCommission}€</p>
                  <p className="text-sm text-muted-foreground mt-1">Commissions</p>
                </div>
                <div className="bg-card rounded-xl border border-border p-5 text-center">
                  <p className="text-3xl font-bold text-foreground">{transactions.filter(t => t.status === "pending").length}</p>
                  <p className="text-sm text-muted-foreground mt-1">Paiements en attente</p>
                </div>
              </div>

              {transactions.length === 0 ? (
                <div className="bg-card rounded-xl border border-border p-12 text-center">
                  <Euro size={40} className="mx-auto text-muted-foreground/30 mb-4" />
                  <p className="text-muted-foreground">Les transactions apparaîtront ici après l'intégration Stripe.</p>
                </div>
              ) : (
                <div className="bg-card rounded-xl border border-border overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border bg-muted">
                        <th className="text-left p-4 font-semibold text-foreground">Date</th>
                        <th className="text-left p-4 font-semibold text-foreground">Montant</th>
                        <th className="text-left p-4 font-semibold text-foreground">Commission</th>
                        <th className="text-left p-4 font-semibold text-foreground">Statut</th>
                      </tr>
                    </thead>
                    <tbody>
                      {transactions.map(t => (
                        <tr key={t.id} className="border-b border-border">
                          <td className="p-4 text-muted-foreground">{new Date(t.created_at).toLocaleDateString("fr-FR")}</td>
                          <td className="p-4 font-semibold text-foreground">{Number(t.amount)}€</td>
                          <td className="p-4 text-muted-foreground">{Number(t.commission)}€</td>
                          <td className="p-4"><span className={`px-2 py-0.5 rounded text-xs font-semibold ${
                            t.status === "completed" ? "bg-primary/10 text-primary" : "bg-yellow-100 text-yellow-800"
                          }`}>{t.status}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ===== NOTIFICATIONS ===== */}
          {tab === "notifications" && (
            <div className="space-y-6">
              <h1 className="font-serif text-3xl font-bold text-foreground">Centre d'alertes</h1>
              {notifications.length === 0 ? (
                <div className="bg-card rounded-xl border border-border p-12 text-center">
                  <Bell size={40} className="mx-auto text-muted-foreground/30 mb-4" />
                  <p className="text-muted-foreground">Aucune alerte.</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {notifications.map(n => (
                    <div key={n.id} className={`bg-card rounded-xl border border-border p-4 ${!n.read ? "border-accent/30 bg-accent/5" : ""}`}>
                      <div className="flex items-start justify-between">
                        <div>
                          <p className={`text-sm ${!n.read ? "font-semibold text-foreground" : "text-muted-foreground"}`}>{n.title}</p>
                          {n.content && <p className="text-xs text-muted-foreground mt-0.5">{n.content}</p>}
                        </div>
                        <p className="text-[10px] text-muted-foreground whitespace-nowrap ml-4">
                          {new Date(n.created_at).toLocaleDateString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ===== LOGS ===== */}
          {tab === "logs" && (
            <div className="space-y-6">
              <h1 className="font-serif text-3xl font-bold text-foreground">Journal d'activité</h1>
              {adminLogs.length === 0 ? (
                <div className="bg-card rounded-xl border border-border p-12 text-center">
                  <ClipboardList size={40} className="mx-auto text-muted-foreground/30 mb-4" />
                  <p className="text-muted-foreground">Aucune action enregistrée.</p>
                </div>
              ) : (
                <div className="bg-card rounded-xl border border-border overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border bg-muted">
                        <th className="text-left p-4 font-semibold text-foreground">Date</th>
                        <th className="text-left p-4 font-semibold text-foreground">Action</th>
                        <th className="text-left p-4 font-semibold text-foreground">Table</th>
                        <th className="text-left p-4 font-semibold text-foreground">Détails</th>
                      </tr>
                    </thead>
                    <tbody>
                      {adminLogs.map(l => (
                        <tr key={l.id} className="border-b border-border">
                          <td className="p-4 text-muted-foreground whitespace-nowrap">{new Date(l.created_at).toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}</td>
                          <td className="p-4 font-medium text-foreground">{l.action}</td>
                          <td className="p-4 text-muted-foreground">{l.target_table || "—"}</td>
                          <td className="p-4 text-muted-foreground text-xs">{l.target_id?.substring(0, 8) || "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;

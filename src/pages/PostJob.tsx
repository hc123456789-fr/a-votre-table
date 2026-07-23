import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft } from "lucide-react";
import Navbar from "@/components/Navbar";

const roleOptions = [
  { value: "commis", label: "Commis" },
  { value: "serveur", label: "Serveur" },
  { value: "plongeur", label: "Plongeur" },
  { value: "mise_en_place", label: "Mise en place" },
  { value: "barman", label: "Barman" },
  { value: "autre", label: "Autre" },
];

const PostJobPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    title: "",
    event_date: "",
    start_time: "",
    duration_hours: 4,
    location: "",
    role: "commis",
    spots: 1,
    pay_rate: 15,
    requirements: "",
    description: "",
  });

  const update = (field: string, value: any) => setForm(prev => ({ ...prev, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);
    const { error } = await (supabase as any).from("job_postings").insert({
      chef_id: user.id,
      title: form.title || `Mission ${form.role}`,
      event_date: form.event_date,
      start_time: form.start_time || null,
      duration_hours: form.duration_hours,
      location: form.location,
      role: form.role,
      spots: form.spots,
      pay_rate: form.pay_rate,
      requirements: form.requirements,
      description: form.description,
    });
    setLoading(false);
    if (error) {
      toast({ variant: "destructive", title: "Erreur", description: error.message });
    } else {
      toast({ title: "Annonce publiée — les extras peuvent désormais candidater." });
      navigate("/dashboard/chef");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-20 container mx-auto px-6 lg:px-12 py-12 max-w-2xl">
        <button onClick={() => navigate(-1)} className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground text-sm mb-8">
          <ArrowLeft size={16} /> Retour
        </button>

        <h1 className="font-serif text-3xl font-bold text-foreground mb-2">Publier une annonce extra</h1>
        <p className="text-muted-foreground mb-8">Trouvez le renfort dont vous avez besoin pour vos prestations.</p>

        <form onSubmit={handleSubmit} className="bg-card rounded-xl border border-border p-6 lg:p-8 space-y-6">
          <div className="space-y-2">
            <Label>Titre de l'annonce</Label>
            <Input value={form.title} onChange={e => update("title", e.target.value)} placeholder="Ex: Commis pour dîner privé" required />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Date</Label>
              <Input type="date" value={form.event_date} onChange={e => update("event_date", e.target.value)} min={new Date().toISOString().split("T")[0]} required />
            </div>
            <div className="space-y-2">
              <Label>Heure de début</Label>
              <Input type="time" value={form.start_time} onChange={e => update("start_time", e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Durée (heures)</Label>
              <Input type="number" value={form.duration_hours} onChange={e => update("duration_hours", parseFloat(e.target.value))} min={1} step={0.5} />
            </div>
            <div className="space-y-2">
              <Label>Lieu</Label>
              <Input value={form.location} onChange={e => update("location", e.target.value)} placeholder="Paris 8ème" required />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Rôle recherché</Label>
              <Select value={form.role} onValueChange={v => update("role", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {roleOptions.map(r => <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Nombre de postes</Label>
              <Input type="number" value={form.spots} onChange={e => update("spots", parseInt(e.target.value))} min={1} />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Rémunération (€/heure)</Label>
            <Input type="number" value={form.pay_rate} onChange={e => update("pay_rate", parseFloat(e.target.value))} min={1} step={0.5} />
          </div>

          <div className="space-y-2">
            <Label>Prérequis (optionnel)</Label>
            <Input value={form.requirements} onChange={e => update("requirements", e.target.value)} placeholder="Expérience en service, tenue noire..." />
          </div>

          <div className="space-y-2">
            <Label>Description de la mission</Label>
            <Textarea value={form.description} onChange={e => update("description", e.target.value)} placeholder="Décrivez les tâches, l'ambiance, les attentes..." rows={4} />
          </div>

          <Button type="submit" disabled={loading} className="w-full bg-accent text-accent-foreground hover:bg-terracotta-dark rounded-lg py-3">
            {loading ? "Publication..." : "Publier l'annonce"}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default PostJobPage;

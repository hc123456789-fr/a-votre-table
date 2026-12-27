import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Mail, Phone, MapPin, Users, CalendarDays, Euro, Sparkles, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button, buttonVariants } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { PROJECT_REQUEST_STATUSES, ProjectRequestStatus } from "@/lib/projectRequest";
import type { Tables } from "@/integrations/supabase/types";

type ProjectRequestRow = Tables<"project_requests">;

export const PROJECT_REQUESTS_KEY = ["admin", "project_requests"] as const;

const statusTone: Record<ProjectRequestStatus, string> = {
  nouveau: "bg-accent/10 text-accent",
  contacte: "bg-status-pending text-status-pending-foreground",
  converti: "bg-primary/10 text-primary",
  clos: "bg-muted text-muted-foreground",
};

const TYPE_LABELS: Record<string, string> = { particulier: "Particulier", entreprise: "Entreprise", extra: "Demande d’extra", contact: "Contact", candidature: "Candidature d’extra" };

/** Applications from extras are stored as contact rows whose subject starts with "Candidature". */
const typeOf = (r: ProjectRequestRow) =>
  r.type_demande === "contact" && r.occasion.startsWith("Candidature") ? "candidature" : r.type_demande;

const detailsOf = (r: ProjectRequestRow) =>
  Object.entries((r.details ?? {}) as Record<string, string | number>).filter(([, v]) => v !== "" && v != null);

const labelOf = (s: string) => PROJECT_REQUEST_STATUSES.find(x => x.value === s)?.label ?? s;

export const useProjectRequests = () =>
  useQuery({
    queryKey: PROJECT_REQUESTS_KEY,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("project_requests")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(500);
      if (error) throw error;
      return data as ProjectRequestRow[];
    },
  });

const RequestCard = ({ request, onLog }: { request: ProjectRequestRow; onLog: (action: string, id: string, details?: unknown) => Promise<void> }) => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [notes, setNotes] = useState(request.notes_admin ?? "");
  useEffect(() => setNotes(request.notes_admin ?? ""), [request.notes_admin]);

  const update = useMutation({
    mutationFn: async (patch: { statut?: ProjectRequestStatus; notes_admin?: string | null }) => {
      const { error } = await supabase.from("project_requests").update(patch).eq("id", request.id);
      if (error) throw error;
      await onLog(patch.statut ? `project_request_${patch.statut}` : "project_request_notes", request.id, patch.statut ? { statut: patch.statut } : undefined);
    },
    onSuccess: (_d, patch) => {
      queryClient.invalidateQueries({ queryKey: PROJECT_REQUESTS_KEY });
      toast({ title: patch.statut ? `Statut : ${labelOf(patch.statut)}` : "Notes enregistrées" });
    },
    onError: (e: Error) => toast({ variant: "destructive", title: "Modification impossible", description: e.message }),
  });

  const remove = useMutation({
    mutationFn: async () => {
      // Without the right to delete, the database answers "no row" instead of an error.
      const { data, error } = await supabase.from("project_requests").delete().eq("id", request.id).select("id");
      if (error) throw error;
      if (!data.length) throw new Error("La demande n’a pas été supprimée.");
      await onLog("project_request_deleted", request.id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PROJECT_REQUESTS_KEY });
      toast({ title: "Demande supprimée" });
    },
    onError: (e: Error) => toast({ variant: "destructive", title: "Suppression impossible", description: e.message }),
  });

  const notesChanged = notes !== (request.notes_admin ?? "");

  return (
    <article className="bg-card rounded-2xl border border-border/70 shadow-soft p-5 space-y-4">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${statusTone[request.statut as ProjectRequestStatus]}`}>
            {labelOf(request.statut)}
          </span>
          <span className="ml-3 text-sm text-muted-foreground">{TYPE_LABELS[typeOf(request)] ?? request.type_demande}</span>
          <h2 className="font-serif text-lg font-medium text-foreground mt-2">{request.occasion} · {request.nom}{request.entreprise ? ` (${request.entreprise})` : ""}</h2>
          <p className="text-xs text-muted-foreground">
            Reçue le {new Date(request.created_at).toLocaleString("fr-FR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}
          </p>
        </div>
        <label className="text-sm text-muted-foreground flex items-center gap-2">
          Statut
          <select
            value={request.statut}
            disabled={update.isPending}
            onChange={e => update.mutate({ statut: e.target.value as ProjectRequestStatus })}
            className="text-sm border border-input bg-background rounded-lg px-3 py-2 text-foreground min-h-[40px]"
          >
            {PROJECT_REQUEST_STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </label>
      </div>

      <div className="grid sm:grid-cols-2 gap-x-6 gap-y-2 text-sm text-foreground">
        <p className="flex items-center gap-2"><MapPin size={14} className="text-muted-foreground" aria-hidden="true" />{request.ville_ou_code_postal ?? "Ville non précisée"}</p>
        {request.nombre_convives != null && (
          <p className="flex items-center gap-2"><Users size={14} className="text-muted-foreground" aria-hidden="true" />{request.nombre_convives} convives</p>
        )}
        <p className="flex items-center gap-2"><CalendarDays size={14} className="text-muted-foreground" aria-hidden="true" />
          {request.date_souhaitee ? new Date(request.date_souhaitee).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) : "Date non précisée"}
        </p>
        <p className="flex items-center gap-2"><Euro size={14} className="text-muted-foreground" aria-hidden="true" />
          {request.budget_indicatif != null ? `${Number(request.budget_indicatif)} € / pers.` : "Budget non précisé"}
        </p>
        <a href={`mailto:${request.email}`} className="flex items-center gap-2 text-accent hover:underline break-all"><Mail size={14} aria-hidden="true" />{request.email}</a>
        {request.telephone && (
          <a href={`tel:${request.telephone.replace(/\s/g, "")}`} className="flex items-center gap-2 text-accent hover:underline"><Phone size={14} aria-hidden="true" />{request.telephone}</a>
        )}
        {detailsOf(request).map(([k, v]) => <p key={k}><span className="text-muted-foreground">{k} : </span>{v}</p>)}
      </div>

      {request.allergies && <p className="text-sm"><span className="text-muted-foreground">Allergies : </span>{request.allergies}</p>}
      {request.message && <p className="text-sm whitespace-pre-line text-foreground">{request.message}</p>}

      <div className="space-y-2 border-t border-border pt-4">
        <label htmlFor={`notes-${request.id}`} className="text-sm font-medium text-foreground">Notes internes</label>
        <Textarea id={`notes-${request.id}`} value={notes} maxLength={5000} onChange={e => setNotes(e.target.value)} placeholder="Chefs proposés, suite donnée..." />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button size="sm" variant="ghost" disabled={remove.isPending} className="rounded-lg text-destructive hover:text-destructive">
                <Trash2 aria-hidden="true" />{remove.isPending ? "Suppression…" : "Supprimer"}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Supprimer la demande de {request.nom} ?</AlertDialogTitle>
                <AlertDialogDescription>
                  Elle disparaît définitivement du site, avec vos notes. L’e-mail reçu dans Gmail reste à supprimer à part.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Annuler</AlertDialogCancel>
                <AlertDialogAction onClick={() => remove.mutate()} className={buttonVariants({ variant: "destructive" })}>Supprimer</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          <Button size="sm" variant="outline" disabled={!notesChanged || update.isPending} onClick={() => update.mutate({ notes_admin: notes.trim() ? notes : null })} className="rounded-lg">
            Enregistrer les notes
          </Button>
        </div>
      </div>
    </article>
  );
};

const ProjectRequestsAdmin = ({ onLog }: { onLog: (action: string, id: string, details?: unknown) => Promise<void> }) => {
  const { data, isLoading, isError } = useProjectRequests();
  const [filter, setFilter] = useState<"all" | ProjectRequestStatus>("all");
  const [type, setType] = useState("all");
  const requests = (data ?? []).filter(r => type === "all" || typeOf(r) === type);
  const filtered = filter === "all" ? requests : requests.filter(r => r.statut === filter);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <h1 className="font-serif text-3xl font-medium text-foreground">Demandes reçues ({filtered.length})</h1>
        <div className="flex flex-wrap gap-3">
        <select value={type} onChange={e => setType(e.target.value)} aria-label="Filtrer par type" className="text-sm border border-input bg-background rounded-lg px-3 py-2">
          <option value="all">Tous les types</option>
          {Object.entries(TYPE_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        <select value={filter} onChange={e => setFilter(e.target.value as typeof filter)} aria-label="Filtrer par statut" className="text-sm border border-input bg-background rounded-lg px-3 py-2">
          <option value="all">Tous les statuts</option>
          {PROJECT_REQUEST_STATUSES.map(s => (
            <option key={s.value} value={s.value}>{s.label} ({requests.filter(r => r.statut === s.value).length})</option>
          ))}
        </select>
        </div>
      </div>
      {isLoading ? (
        <p className="text-muted-foreground text-center py-12">Chargement…</p>
      ) : isError ? (
        <p className="text-destructive text-center py-12">Impossible de charger les demandes.</p>
      ) : filtered.length === 0 ? (
        <div className="bg-card rounded-2xl border border-border/70 p-12 text-center">
          <Sparkles size={36} className="mx-auto text-muted-foreground/40 mb-4" aria-hidden="true" />
          <p className="text-muted-foreground">{filter === "all" && type === "all" ? "Aucune demande pour le moment." : "Aucune demande avec ces filtres."}</p>
        </div>
      ) : (
        <div className="space-y-4">{filtered.map(r => <RequestCard key={r.id} request={r} onLog={onLog} />)}</div>
      )}
    </div>
  );
};

export default ProjectRequestsAdmin;

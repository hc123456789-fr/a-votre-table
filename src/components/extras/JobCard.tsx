import { MapPin, Clock, Calendar, Euro, ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

const roleLabels: Record<string, string> = {
  commis: "Commis",
  serveur: "Serveur",
  plongeur: "Plongeur",
  mise_en_place: "Mise en place",
  barman: "Barman",
  autre: "Autre",
};

export interface Job {
  id: string;
  title?: string | null;
  role: string;
  event_date: string;
  start_time?: string | null;
  duration_hours: number | string;
  location: string;
  pay_rate: number | string;
  description?: string | null;
  status?: string;
  created_at?: string | null;
  spots?: number;
  filled_spots?: number;
}

interface JobCardProps {
  job: Job;
  applied: boolean;
  onApply: (jobId: string) => void;
  canApply: boolean;
  applyingId?: string | null;
}

const isNew = (createdAt?: string | null) => {
  if (!createdAt) return false;
  const diff = Date.now() - new Date(createdAt).getTime();
  return diff < 7 * 24 * 60 * 60 * 1000;
};

const isClosed = (job: Job) =>
  job.status === "closed" ||
  job.status === "filled" ||
  (typeof job.spots === "number" && typeof job.filled_spots === "number" && job.filled_spots >= job.spots);

export const JobCard = ({ job, applied, onApply, canApply, applyingId }: JobCardProps) => {
  const closed = isClosed(job);
  const applying = applyingId === job.id;

  return (
    <div className="bg-card rounded-2xl p-6 lg:p-7 border border-border/50 shadow-soft hover:shadow-card transition-all duration-300 group">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="px-3 py-1 bg-accent/10 text-accent rounded-full text-xs font-semibold">
              {roleLabels[job.role] || job.role}
            </span>
            {isNew(job.created_at) && (
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-primary/10 text-primary rounded-full text-xs font-semibold">
                <Sparkles size={11} /> Nouveau
              </span>
            )}
            {closed && (
              <span className="px-3 py-1 bg-muted text-muted-foreground rounded-full text-xs font-medium">
                Mission fermée
              </span>
            )}
          </div>

          <h3 className="font-serif font-bold text-foreground text-lg leading-snug">
            {job.title || `Mission ${roleLabels[job.role] || job.role}`}
          </h3>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 mt-3 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Calendar size={14} className="text-accent/60" />
              {new Date(job.event_date).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" })}
            </span>
            {job.start_time && (
              <span className="flex items-center gap-1.5">
                <Clock size={14} className="text-accent/60" />
                {job.start_time.slice(0, 5)} · {Number(job.duration_hours)}h
              </span>
            )}
            <span className="flex items-center gap-1.5">
              <MapPin size={14} className="text-accent/60" />
              {job.location}
            </span>
            <span className="flex items-center gap-1.5 font-semibold text-foreground">
              <Euro size={14} className="text-accent" />
              {Number(job.pay_rate)}€/h
            </span>
          </div>

          {job.description && (
            <p className="text-sm text-muted-foreground mt-3 line-clamp-2 leading-relaxed">
              {job.description}
            </p>
          )}
        </div>

        <div className="shrink-0">
          {applied ? (
            <span className="inline-flex items-center px-5 py-2.5 text-sm font-medium bg-muted text-muted-foreground rounded-xl">
              ✓ Candidature envoyée
            </span>
          ) : closed ? (
            <span className="inline-flex items-center px-5 py-2.5 text-sm font-medium bg-muted text-muted-foreground rounded-xl">
              Fermée
            </span>
          ) : (
            <Button
              onClick={() => onApply(job.id)}
              disabled={!canApply || applying}
              aria-label={`Postuler à la mission ${job.title || job.role}`}
              className="btn-brand-olive rounded-xl shadow-soft px-6 focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
            >
              {applying ? "Envoi…" : (<>Postuler <ArrowRight size={14} className="ml-1.5" /></>)}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export const JobCardSkeleton = () => (
  <div className="bg-card rounded-2xl p-7 animate-pulse shadow-soft h-36" />
);

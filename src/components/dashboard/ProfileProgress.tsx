import { Check, ChevronRight, Circle } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface ProgressItem {
  key: string;
  label: string;
  complete: boolean;
  onClick?: () => void;
}

interface ProfileProgressProps {
  items: ProgressItem[];
  compact?: boolean;
}

const ProfileProgress = ({ items, compact = false }: ProfileProgressProps) => {
  const completed = items.filter(item => item.complete).length;
  const percentage = items.length ? Math.round((completed / items.length) * 100) : 0;

  return (
    <section className="rounded-lg border border-border bg-card p-5 shadow-soft sm:p-6" aria-labelledby="profile-progress-title">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase text-muted-foreground">Votre visibilité</p>
          <h2 id="profile-progress-title" className="mt-1 font-serif text-xl font-medium text-foreground">Profil complété</h2>
        </div>
        <strong className="font-serif text-3xl text-foreground">{percentage}%</strong>
      </div>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={percentage} aria-valuemin={0} aria-valuemax={100} aria-label={`Profil complété à ${percentage} %`}>
        <div className="h-full rounded-full bg-accent transition-all duration-500" style={{ width: `${percentage}%` }} />
      </div>
      {!compact && (
        <div className="mt-5 grid gap-1 sm:grid-cols-2">
          {items.map(item => (
            <Button
              key={item.key}
              type="button"
              variant="ghost"
              disabled={!item.onClick && !item.complete}
              onClick={item.onClick}
              className="h-auto justify-start gap-3 px-2 py-2 text-left font-normal disabled:opacity-100"
            >
              {item.complete ? (
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent/10 text-accent"><Check size={13} /></span>
              ) : (
                <Circle size={20} className="shrink-0 text-muted-foreground/50" />
              )}
              <span className={item.complete ? "text-foreground" : "text-muted-foreground"}>{item.label}</span>
              {!item.complete && item.onClick && <ChevronRight size={14} className="ml-auto text-muted-foreground" />}
            </Button>
          ))}
        </div>
      )}
    </section>
  );
};

export default ProfileProgress;
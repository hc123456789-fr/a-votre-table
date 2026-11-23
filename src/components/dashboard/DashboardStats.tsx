import type { LucideIcon } from "lucide-react";

export interface DashboardStat {
  label: string;
  value?: number | string;
  icon: LucideIcon;
  unavailable?: boolean;
}

interface DashboardStatsProps {
  stats: DashboardStat[];
}

const DashboardStats = ({ stats }: DashboardStatsProps) => (
  <section aria-labelledby="dashboard-stats-title">
    <div className="mb-4 flex items-end justify-between gap-4">
      <div>
        <p className="text-xs font-semibold uppercase text-muted-foreground">Votre activité</p>
        <h2 id="dashboard-stats-title" className="mt-1 font-serif text-xl font-medium text-foreground">En un coup d’œil</h2>
      </div>
    </div>
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
      {stats.map(({ label, value, icon: Icon, unavailable }) => (
        <article key={label} className="rounded-lg border border-border bg-card p-5 shadow-soft">
          <div className="mb-5 flex h-9 w-9 items-center justify-center rounded-full bg-accent/10 text-accent">
            <Icon size={17} aria-hidden="true" />
          </div>
          {unavailable ? (
            <p className="min-h-9 text-sm font-medium leading-5 text-muted-foreground">Aucune donnée pour le moment</p>
          ) : (
            <p className="font-serif text-3xl font-medium text-foreground">{value}</p>
          )}
          <p className="mt-2 text-xs font-medium text-muted-foreground">{label}</p>
        </article>
      ))}
    </div>
  </section>
);

export default DashboardStats;
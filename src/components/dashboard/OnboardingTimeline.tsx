import type { LucideIcon } from "lucide-react";
import { ArrowDown } from "lucide-react";

export interface TimelineStep {
  label: string;
  icon: LucideIcon;
}

interface OnboardingTimelineProps {
  steps: TimelineStep[];
}

const OnboardingTimeline = ({ steps }: OnboardingTimelineProps) => (
  <section className="rounded-lg border border-border bg-card p-6 shadow-soft sm:p-7" aria-labelledby="extra-journey-title">
    <div className="max-w-xl">
      <p className="text-xs font-semibold uppercase text-muted-foreground">Fonctionnement</p>
      <h2 id="extra-journey-title" className="mt-1 font-serif text-xl font-medium text-foreground">De votre profil au paiement</h2>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">Chaque étape vous rapproche de votre prochaine mission.</p>
    </div>
    <ol className="mt-7 grid gap-2 sm:grid-cols-5 sm:items-start">
      {steps.map(({ label, icon: Icon }, index) => (
        <li key={label} className="flex flex-col items-center text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-full border border-accent/20 bg-accent/10 text-accent">
            <Icon size={18} aria-hidden="true" />
          </div>
          <span className="mt-2 text-xs font-semibold leading-5 text-foreground">{label}</span>
          {index < steps.length - 1 && <ArrowDown size={14} className="my-2 text-muted-foreground/50 sm:hidden" aria-hidden="true" />}
        </li>
      ))}
    </ol>
  </section>
);

export default OnboardingTimeline;
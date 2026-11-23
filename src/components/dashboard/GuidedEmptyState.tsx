import type { LucideIcon } from "lucide-react";
import { ArrowDown } from "lucide-react";
import { Button } from "@/components/ui/button";

interface GuidedEmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  steps?: string[];
}

const GuidedEmptyState = ({ icon: Icon, title, description, actionLabel, onAction, steps }: GuidedEmptyStateProps) => (
  <div className="rounded-2xl border border-border/70 bg-card shadow-soft px-6 py-10 text-center sm:px-10 sm:py-12">
    <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-border bg-muted/40 text-accent">
      <Icon size={24} strokeWidth={1.5} aria-hidden="true" />
    </div>
    <h2 className="font-serif text-xl font-medium text-foreground">{title}</h2>
    <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-muted-foreground">{description}</p>
    {steps && steps.length > 0 && (
      <ol className="mx-auto mt-7 flex max-w-sm flex-col items-center" aria-label="Étapes">
        {steps.map((step, index) => (
          <li key={step} className="flex flex-col items-center">
            <span className="rounded-full border border-border bg-background px-4 py-2 text-xs font-medium text-foreground">{step}</span>
            {index < steps.length - 1 && <ArrowDown size={14} className="my-1.5 text-muted-foreground/50" aria-hidden="true" />}
          </li>
        ))}
      </ol>
    )}
    {actionLabel && onAction && (
      <Button onClick={onAction} className="btn-brand-olive mt-7">{actionLabel}</Button>
    )}
  </div>
);

export default GuidedEmptyState;
import type { LucideIcon } from "lucide-react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface QuickAction {
  label: string;
  description: string;
  icon: LucideIcon;
  onClick: () => void;
}

interface QuickActionsProps {
  actions: QuickAction[];
}

const QuickActions = ({ actions }: QuickActionsProps) => (
  <section aria-labelledby="quick-actions-title">
    <p className="text-xs font-semibold uppercase text-muted-foreground">Pour avancer</p>
    <h2 id="quick-actions-title" className="mt-1 font-serif text-xl font-medium text-foreground">Actions rapides</h2>
    <div className="mt-4 grid gap-3 md:grid-cols-3">
      {actions.map(({ label, description, icon: Icon, onClick }) => (
        <Button
          key={label}
          type="button"
          variant="outline"
          onClick={onClick}
          className="group h-auto min-h-28 justify-start rounded-lg border-border bg-card p-5 text-left shadow-soft hover:border-accent/30 hover:bg-card hover:text-foreground"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent/10 text-accent">
            <Icon size={17} aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1 whitespace-normal">
            <span className="block font-semibold text-foreground">{label}</span>
            <span className="mt-1 block text-xs font-normal leading-5 text-muted-foreground">{description}</span>
          </span>
          <ArrowRight size={16} className="text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </Button>
      ))}
    </div>
  </section>
);

export default QuickActions;
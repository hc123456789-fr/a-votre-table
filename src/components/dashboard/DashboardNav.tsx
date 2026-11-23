import type { LucideIcon } from "lucide-react";

type Tab = { key: string; label: string; icon: LucideIcon };

interface Props {
  name: string;
  spaceLabel: string;
  tabs: Tab[];
  active: string;
  onChange: (key: string) => void;
  badge?: (key: string) => number;
}

/** Shared sidebar (desktop) + bottom bar (mobile) for client, chef and extra spaces. */
const DashboardNav = ({ name, spaceLabel, tabs, active, onChange, badge = () => 0 }: Props) => (
  <>
    <aside className="hidden lg:block w-64 shrink-0 min-h-screen bg-card border-r border-border p-6 pt-8">
      <div className="mb-8">
        <p className="eyebrow">{spaceLabel}</p>
        <p className="mt-2 font-serif text-xl text-foreground leading-tight">{name}</p>
      </div>
      <nav className="space-y-1" aria-label={`Navigation ${spaceLabel.toLowerCase()}`}>
        {tabs.map((t) => {
          const isActive = active === t.key;
          const n = badge(t.key);
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => onChange(t.key)}
              aria-current={isActive ? "page" : undefined}
              className={`w-full min-h-[44px] flex items-center gap-3 px-4 rounded-lg text-sm font-medium transition-colors ${
                isActive ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <t.icon size={18} aria-hidden="true" />
              <span className="flex-1 text-left">{t.label}</span>
              {n > 0 && (
                <span className={`min-w-5 h-5 px-1.5 rounded-full text-[11px] font-semibold flex items-center justify-center ${isActive ? "bg-primary-foreground/20 text-primary-foreground" : "bg-accent text-accent-foreground"}`}>
                  {n}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </aside>

    <nav
      className="lg:hidden fixed bottom-0 left-0 right-0 bg-card/95 backdrop-blur border-t border-border flex overflow-x-auto z-40"
      aria-label={`Navigation mobile ${spaceLabel.toLowerCase()}`}
    >
      {tabs.map((t) => {
        const isActive = active === t.key;
        const n = badge(t.key);
        return (
          <button
            key={t.key}
            type="button"
            onClick={() => onChange(t.key)}
            aria-current={isActive ? "page" : undefined}
            className={`relative min-w-[76px] flex-1 min-h-[60px] flex flex-col items-center justify-center gap-1 px-2 text-[11px] font-medium ${isActive ? "text-accent" : "text-muted-foreground"}`}
          >
            {isActive && <span className="absolute top-0 inset-x-4 h-0.5 rounded-full bg-accent" aria-hidden="true" />}
            <t.icon size={18} aria-hidden="true" />
            <span>{t.label}</span>
            {n > 0 && <span className="absolute right-3 top-1.5 min-w-4 rounded-full bg-accent px-1 text-[10px] text-accent-foreground">{n}</span>}
          </button>
        );
      })}
    </nav>
  </>
);

export default DashboardNav;

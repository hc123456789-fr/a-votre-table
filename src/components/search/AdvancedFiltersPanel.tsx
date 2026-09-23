import { useEffect, useState, ReactNode } from "react";
import { format, parseISO } from "date-fns";
import { fr } from "date-fns/locale";
import { CalendarIcon, Minus, Plus, BadgeCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { EVENT_TYPES, DIETARY_OPTIONS, EXTRA_SERVICES, TaxonomyOption } from "@/lib/services";

export const ADVANCED_KEYS = [
  "date", "convives", "cuisine", "regimes", "budget_max",
  "evenement", "services_sup", "experience_min", "note_min", "verified",
] as const;
export type AdvancedKey = (typeof ADVANCED_KEYS)[number];
export type AdvancedValues = Record<AdvancedKey, string>;

export const EMPTY_ADVANCED: AdvancedValues = ADVANCED_KEYS.reduce(
  (acc, k) => ({ ...acc, [k]: "" }), {} as AdvancedValues
);

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  side: "right" | "bottom";
  values: AdvancedValues;
  cuisineTypes: string[];
  onApply: (values: AdvancedValues) => void;
}

const BUDGETS = ["50", "80", "120", "200"];
const EXPERIENCES = ["3", "5", "10"];
const RATINGS = [{ v: "3", l: "3★" }, { v: "4", l: "4★" }, { v: "4.5", l: "4,5★" }];

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="py-7 border-b border-border/60 last:border-0">
    <h3 className="font-serif text-lg font-semibold text-foreground mb-4">{title}</h3>
    <div className="space-y-5">{children}</div>
  </section>
);

const FieldLabel = ({ children }: { children: ReactNode }) => (
  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-2.5">{children}</p>
);

const Pill = ({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) => (
  <button
    type="button"
    aria-pressed={active}
    onClick={onClick}
    className={`px-4 py-2 rounded-full border text-sm transition-all duration-200 ${
      active
        ? "bg-accent text-accent-foreground border-accent shadow-soft"
        : "bg-background border-border/70 text-foreground hover:border-foreground/40"
    }`}
  >
    {children}
  </button>
);

const AdvancedFiltersPanel = ({ open, onOpenChange, side, values, cuisineTypes, onApply }: Props) => {
  const [draft, setDraft] = useState<AdvancedValues>(values);

  useEffect(() => { if (open) setDraft(values); }, [open, values]);

  const set = (k: AdvancedKey, v: string) => setDraft((d) => ({ ...d, [k]: v }));
  const single = (k: AdvancedKey, v: string) => set(k, draft[k] === v ? "" : v);
  const list = (k: AdvancedKey) => (draft[k] ? draft[k].split(",") : []);
  const toggle = (k: AdvancedKey, slug: string) => {
    const cur = list(k);
    set(k, (cur.includes(slug) ? cur.filter((s) => s !== slug) : [...cur, slug]).join(","));
  };
  const multi = (k: AdvancedKey, options: TaxonomyOption[]) => (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <Pill key={o.slug} active={list(k).includes(o.slug)} onClick={() => toggle(k, o.slug)}>{o.label}</Pill>
      ))}
    </div>
  );
  const guests = Number(draft.convives || 0);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side={side}
        className={`flex flex-col p-0 gap-0 ${side === "bottom" ? "h-[92dvh] rounded-t-3xl" : "w-full sm:max-w-md"}`}
      >
        <SheetHeader className="px-7 pt-7 pb-4 text-left border-b border-border/60">
          <SheetTitle className="font-serif text-2xl">Filtres</SheetTitle>
          <SheetDescription>Affinez votre recherche selon votre événement.</SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-7">
          <Section title="Disponibilités">
            <div>
              <FieldLabel>Date</FieldLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={`w-full h-12 justify-start rounded-xl border-border/70 font-normal ${draft.date ? "text-foreground" : "text-muted-foreground"}`}
                  >
                    <CalendarIcon size={16} className="mr-2" />
                    {draft.date ? format(parseISO(draft.date), "EEEE d MMMM yyyy", { locale: fr }) : "Choisir une date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    locale={fr}
                    selected={draft.date ? parseISO(draft.date) : undefined}
                    onSelect={(d) => set("date", d ? format(d, "yyyy-MM-dd") : "")}
                    disabled={(d) => d < new Date(new Date().setHours(0, 0, 0, 0))}
                    initialFocus
                    className="p-3 pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-foreground">Nombre de convives</p>
                <p className="text-xs text-muted-foreground">{guests ? `${guests} personne${guests > 1 ? "s" : ""}` : "Non précisé"}</p>
              </div>
              <div className="flex items-center gap-3">
                <Button
                  variant="outline" size="icon" className="h-9 w-9 rounded-full border-border/70"
                  aria-label="Moins de convives" disabled={!guests}
                  onClick={() => set("convives", guests > 1 ? String(guests - 1) : "")}
                ><Minus size={14} /></Button>
                <span className="w-6 text-center text-sm font-medium tabular-nums">{guests || "–"}</span>
                <Button
                  variant="outline" size="icon" className="h-9 w-9 rounded-full border-border/70"
                  aria-label="Plus de convives"
                  onClick={() => set("convives", String(guests + 1))}
                ><Plus size={14} /></Button>
              </div>
            </div>
          </Section>

          <Section title="Cuisine">
            <div>
              <FieldLabel>Type de cuisine</FieldLabel>
              <div className="flex flex-wrap gap-2">
                {cuisineTypes.map((c) => (
                  <Pill key={c} active={draft.cuisine === c} onClick={() => single("cuisine", c)}>{c}</Pill>
                ))}
              </div>
            </div>
            <div>
              <FieldLabel>Régimes alimentaires</FieldLabel>
              {multi("regimes", DIETARY_OPTIONS)}
            </div>
          </Section>

          <Section title="Budget">
            <FieldLabel>Maximum par personne</FieldLabel>
            <div className="flex flex-wrap gap-2">
              {BUDGETS.map((b) => (
                <Pill key={b} active={draft.budget_max === b} onClick={() => single("budget_max", b)}>≤ {b} €</Pill>
              ))}
            </div>
          </Section>

          <Section title="Événement">
            {multi("evenement", EVENT_TYPES)}
          </Section>

          <Section title="Services">
            {multi("services_sup", EXTRA_SERVICES)}
          </Section>

          <Section title="Qualité">
            <div>
              <FieldLabel>Expérience minimale</FieldLabel>
              <div className="flex flex-wrap gap-2">
                {EXPERIENCES.map((e) => (
                  <Pill key={e} active={draft.experience_min === e} onClick={() => single("experience_min", e)}>{e} ans et +</Pill>
                ))}
              </div>
            </div>
            <div>
              <FieldLabel>Note minimale</FieldLabel>
              <div className="flex flex-wrap gap-2">
                {RATINGS.map((r) => (
                  <Pill key={r.v} active={draft.note_min === r.v} onClick={() => single("note_min", r.v)}>{r.l} et +</Pill>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between gap-4 pt-1">
              <Label htmlFor="adv-verified" className="flex items-center gap-2 text-sm font-medium cursor-pointer">
                <BadgeCheck size={16} className="text-accent" /> Profils vérifiés uniquement
              </Label>
              <Switch
                id="adv-verified"
                checked={draft.verified === "1"}
                onCheckedChange={(v) => set("verified", v ? "1" : "")}
              />
            </div>
          </Section>
        </div>

        <div className="flex items-center justify-between gap-3 px-7 py-5 border-t border-border/60 bg-background">
          <Button variant="ghost" className="underline underline-offset-4" onClick={() => setDraft(EMPTY_ADVANCED)}>
            Réinitialiser
          </Button>
          <Button
            className="btn-brand-olive rounded-xl h-12 px-6"
            onClick={() => { onApply(draft); onOpenChange(false); }}
          >
            Appliquer les filtres
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default AdvancedFiltersPanel;

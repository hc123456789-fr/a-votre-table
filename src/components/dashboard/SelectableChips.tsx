import type { TaxonomyOption } from "@/lib/services";

interface SelectableChipsProps {
  options: TaxonomyOption[];
  values: string[];
  onChange: (values: string[]) => void;
}

const SelectableChips = ({ options, values, onChange }: SelectableChipsProps) => (
  <div className="flex flex-wrap gap-2">
    {options.map(option => {
      const active = values.includes(option.slug);
      return (
        <button
          key={option.slug}
          type="button"
          aria-pressed={active}
          onClick={() => onChange(active ? values.filter(value => value !== option.slug) : [...values, option.slug])}
          className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
            active
              ? "border-accent/40 bg-accent/10 text-accent"
              : "border-border bg-background text-muted-foreground hover:border-accent/30 hover:text-foreground"
          }`}
        >
          {option.label}
        </button>
      );
    })}
  </div>
);

export default SelectableChips;
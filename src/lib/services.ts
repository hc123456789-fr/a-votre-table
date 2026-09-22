/**
 * Types de prestation proposés par les chefs.
 * Source unique : ajouter une entrée ici la rend disponible partout
 * (barre de recherche accueil, filtres /chefs, espace chef).
 * `slug` est la valeur stockée en base (chef_profiles.service_types) et dans l'URL.
 */
export interface ServiceType {
  slug: string;
  label: string;
}

export const SERVICE_TYPES: ServiceType[] = [
  { slug: "chef-a-domicile", label: "Chef à domicile" },
  { slug: "chef-a-demeure", label: "Chef à demeure" },
  { slug: "traiteur", label: "Traiteur" },
  { slug: "catering", label: "Catering" },
  { slug: "chef-evenementiel", label: "Chef événementiel" },
  { slug: "patissier", label: "Pâtissier" },
  { slug: "barman", label: "Barman" },
  { slug: "cours-de-cuisine", label: "Cours de cuisine" },
  { slug: "batch-cooking", label: "Batch cooking" },
  { slug: "hote-professionnel", label: "Maître d'hôtel" },
];

export const getServiceLabel = (slug: string): string =>
  SERVICE_TYPES.find((s) => s.slug === slug)?.label ?? slug;

export const isServiceSlug = (value: string): boolean =>
  SERVICE_TYPES.some((s) => s.slug === value);

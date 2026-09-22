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
  { slug: "patissier", label: "Pâtissier" },
  { slug: "batch-cooking", label: "Batch cooking" },
  { slug: "cours-de-cuisine", label: "Cours de cuisine" },
  { slug: "chef-evenementiel", label: "Chef événementiel" },
  { slug: "hote-professionnel", label: "Hôte professionnel" },
  { slug: "barman", label: "Barman" },
  { slug: "catering", label: "Catering" },
];

export const getServiceLabel = (slug: string): string =>
  SERVICE_TYPES.find((s) => s.slug === slug)?.label ?? slug;

export const isServiceSlug = (value: string): boolean =>
  SERVICE_TYPES.some((s) => s.slug === value);

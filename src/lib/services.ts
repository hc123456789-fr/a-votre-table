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

/**
 * Taxonomies multi-valeurs du profil chef.
 * Source unique : ajouter une entrée la rend disponible dans l'espace chef
 * et (à terme) dans les filtres avancés /chefs.
 * `slug` est la valeur stockée en base.
 */
export interface TaxonomyOption {
  slug: string;
  label: string;
}

export const EVENT_TYPES: TaxonomyOption[] = [
  { slug: "diner-prive", label: "Dîner privé" },
  { slug: "dejeuner", label: "Déjeuner" },
  { slug: "anniversaire", label: "Anniversaire" },
  { slug: "mariage", label: "Mariage" },
  { slug: "evenement-entreprise", label: "Événement d'entreprise" },
  { slug: "cocktail", label: "Cocktail" },
  { slug: "evjf-evg", label: "EVJF / EVG" },
  { slug: "team-building", label: "Team building" },
  { slug: "reception", label: "Réception" },
];

export const DIETARY_OPTIONS: TaxonomyOption[] = [
  { slug: "vegetarien", label: "Végétarien" },
  { slug: "vegan", label: "Vegan" },
  { slug: "sans-gluten", label: "Sans gluten" },
  { slug: "casher", label: "Casher" },
  { slug: "halal", label: "Halal" },
  { slug: "sans-lactose", label: "Sans lactose" },
];

export const EXTRA_SERVICES: TaxonomyOption[] = [
  { slug: "service-a-table", label: "Service à table" },
  { slug: "maitre-hotel", label: "Maître d'hôtel" },
  { slug: "sommelier", label: "Sommelier" },
  { slug: "barman", label: "Barman" },
  { slug: "cocktail", label: "Cocktail" },
  { slug: "patisserie", label: "Pâtisserie" },
  { slug: "location-vaisselle", label: "Location de vaisselle" },
  { slug: "courses-incluses", label: "Courses incluses" },
];

const labelFrom = (list: TaxonomyOption[], slug: string) =>
  list.find((o) => o.slug === slug)?.label ?? slug;

export const getEventTypeLabel = (slug: string) => labelFrom(EVENT_TYPES, slug);
export const getDietaryLabel = (slug: string) => labelFrom(DIETARY_OPTIONS, slug);
export const getExtraServiceLabel = (slug: string) => labelFrom(EXTRA_SERVICES, slug);

/** Délai de réponse habituel d'un chef, affiché sur l'accueil, la fiche et la réservation. */
export const CHEF_RESPONSE_DELAY = "48 h";

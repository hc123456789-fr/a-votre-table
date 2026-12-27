/** Status values stored in project_requests.statut, with their display labels. */
export const PROJECT_REQUEST_STATUSES = [
  { value: "nouveau", label: "Nouveau" },
  { value: "contacte", label: "Contacté" },
  { value: "converti", label: "Converti" },
  { value: "clos", label: "Clos" },
] as const;

export type ProjectRequestStatus = (typeof PROJECT_REQUEST_STATUSES)[number]["value"];

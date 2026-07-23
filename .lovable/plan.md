
# LOT 1 — Homepage & Navigation (plan ajusté, prêt à implémenter)

Périmètre strict, uniquement présentation. Zéro backend, zéro auth, zéro RLS, zéro Stripe, zéro nouvelle route, zéro suppression de fonctionnalité.

## Fichiers touchés (7)

**Créés** :
- `src/components/TrustStrip.tsx`
- `src/components/HomeSearchBar.tsx`
- `src/components/ProfileOrientation.tsx`

**Modifiés** :
- `src/components/HeroSection.tsx`
- `src/components/Navbar.tsx`
- `src/pages/Index.tsx`
- `src/pages/ChefDiscovery.tsx` *(exception autorisée — lecture query params uniquement)*

Aucun autre fichier ne sera touché.

---

## 1. `HeroSection.tsx` — hero client plein écran

Remplace le split-screen 50/50 par un hero unique orienté client. Image `hero-particulier-dressage.jpg` conservée, `object-[35%_center]`, `loading="eager"`, `fetchPriority="high"`. Double dégradé pour lisibilité WCAG AA.

- Hauteur `min-h-[70vh]` mobile / `min-h-[80vh]` desktop.
- Kicker : `— À VOTRE TABLE`.
- H1 (Playfair) : « Un chef à domicile pour transformer votre repas en *expérience*. »
- Sous-titre (exact, validé) : « Découvrez des chefs sélectionnés pour vos dîners, anniversaires et événements. Comparez leurs univers, choisissez votre menu et organisez simplement une expérience à domicile. »
- CTA principal : `btn-brand-olive` **« Trouver un chef »** → `/chefs`.
- CTA secondaire : lien discret bordure `border-white/40` **« Je suis chef ou extra »** → ancre `#profils`.
- Image `hero-pro-brigade-service.jpg` **conservée dans les assets** (plus utilisée ici, mais pas supprimée).

## 2. `TrustStrip.tsx` — bandeau réassurance (nouveau)

Grid `sm:grid-cols-2 lg:grid-cols-4`, fond `bg-warm-cream`, icônes Lucide en accent vert. Wording **exact validé par le brief** :

| Titre | Texte |
|---|---|
| Profils examinés | Les informations des chefs sont examinées avant leur mise en avant. |
| Paiement sécurisé | Les paiements sont traités par une solution sécurisée. |
| Accompagnement personnalisé | À Votre Table vous accompagne dans l'organisation de votre prestation. |
| Informations transparentes | Prix, prestations et conditions sont présentés avant validation. |

Aucune promesse absolue (« zéro surprise », « aucun débit avant confirmation », « support 24/7 »).

## 3. `HomeSearchBar.tsx` — barre de recherche honnête (nouveau)

Décision clé après audit de `ChefDiscovery.tsx` : **seuls `ville` et `cuisine` mappent à des filtres réellement appliqués**. Pour respecter la contrainte « la barre ne doit pas donner l'impression que les critères sont appliqués s'ils sont ensuite ignorés », la barre expose **uniquement ces 2 champs** :

- **Ville** (input texte libre, `autocomplete="address-level2"`) → `?ville=`
- **Type de cuisine** (select : options identiques à `cuisineTypes` de ChefDiscovery) → `?cuisine=`
- Bouton `btn-brand-olive` **« Voir les chefs »** → navigation `/chefs?ville=…&cuisine=…` (params vides omis).

Les champs « date » / « convives » / « type d'événement » sont **volontairement absents** — ils réapparaîtront en LOT 2/3 quand les filtres correspondants seront ajoutés à `ChefDiscovery`.

Positionnement : conteneur `container mx-auto -mt-10 md:-mt-14` pour chevaucher le bas du hero (desktop) tout en restant lisible mobile.

Accessibilité : chaque champ a un `<label>` visible, focus visible `ring-accent`, hauteurs ≥ 48 px.

## 4. `ProfileOrientation.tsx` — 3 cartes de parcours (nouveau)

Section `id="profils"` avec `scroll-mt-24` pour l'ancre du hero.

Titre (Playfair) : « Quel est votre projet ? » — sous-titre neutre.

3 cartes symétriques :

| Kicker | Titre | CTA | Route |
|---|---|---|---|
| Particulier | Organisez un repas qui vous ressemble | `btn-brand-olive` Trouver mon chef | `/chefs` |
| Chef | Développez votre activité de chef à domicile | `btn-outline-olive` Rejoindre la plateforme | `/auth/signup?role=chef` (route existante, `AuthContext` gère déjà `pending_role`) |
| Extra | Trouvez des missions adaptées à vos disponibilités | `btn-outline-olive` Voir les missions | `/extras-jobs` |

Textes exacts du brief. Icônes Lucide (`Utensils`, `ChefHat`, `Briefcase`), pas d'images bitmap (évite d'ajouter des assets).

## 5. `Index.tsx` — recomposition

Ordre final :
1. `Navbar`
2. `HeroSection`
3. `HomeSearchBar` *(nouveau, chevauche le hero)*
4. `TrustStrip` *(nouveau)*
5. `ProfileOrientation` *(nouveau, `#profils`)*
6. `ValueProposition` *(inchangé)*
7. `HowItWorks` *(inchangé)*
8. `FeaturedChefs` *(inchangé)*
9. `PrestationsGallery` *(inchangé)*
10. `ExperienceSection` *(inchangé)*
11. `Footer`

## 6. `Navbar.tsx` — navigation par rôle + CTA header

**Visiteur non connecté** :
- Liens : Nos Chefs / Missions Extra / Comment ça marche / FAQ / Contact.
- **Ajout CTA header** `btn-brand-olive` **« Trouver un chef »** → `/chefs` (visible desktop + en tête du menu mobile).

**Connecté** — chaque rôle a une liste dédiée qui n'utilise **que des routes existantes et sans doublons pointant vers la même vue** :

| Rôle | Nav header |
|---|---|
| Admin | Administration (`/admin`) · Nos Chefs (`/chefs`) · Missions Extra (`/extras-jobs`) |
| Chef | Publier une mission (`/extras-jobs/post`) · Missions Extra (`/extras-jobs`) · Contact (`/contact`) |
| Extra | Missions Extra (`/extras-jobs`) · Nos Chefs (`/chefs`) · Contact (`/contact`) |
| Client | Nos Chefs (`/chefs`) · Comment ça marche (`/comment-ca-marche`) · Contact (`/contact`) |

Le bloc utilisateur à droite (avatar/nom → **« Mon espace »** vers son dashboard via `getDashboardPath`, `NotificationBell`, `LogOut`) est **inchangé**. « Mon espace » est le seul point d'entrée vers le dashboard rôle — pas de doublon dans la nav principale.

## 7. `ChefDiscovery.tsx` — lecture query params (minimal, non-régressif)

Ajouts strictement limités :

- Import `useSearchParams` de `react-router-dom`.
- Nouveau `useEffect` (mount only) qui lit `ville` et `cuisine` et pré-remplit `locationFilter` / `cuisineFilter` s'ils sont présents, puis ouvre le panneau `showFilters` pour rendre les critères actifs visibles.
- **Aucun autre paramètre n'est lu** (les futurs `date`, `guests`, `type` seront traités en LOT 2/3 avec leurs filtres associés).
- Aucun changement dans `fetchChefs`, la logique de filtrage, les appels Supabase, la structure des cartes ou le UI existant.

## Vérifications post-implémentation

- Build TypeScript vert.
- Route `/` : hero + search bar + trust + orientation + sections existantes rendues dans l'ordre, sans overflow horizontal.
- Route `/chefs?ville=Paris&cuisine=Italienne` : filtres pré-remplis, panneau filtres ouvert, liste filtrée correspondante.
- Route `/chefs?ville=Paris&date=2026-01-01` : `ville` pré-rempli, `date` ignoré silencieusement, aucune erreur console.
- Screenshots Playwright 375 / 768 / 1440 sur `/` et `/chefs`.
- Navigation : rendu visiteur vs rendu avec session de test disponible dans l'environnement (aucun identifiant personnel exposé dans le code ni les logs).
- Ancre `#profils` : clic sur « Je suis chef ou extra » dans le hero scrolle correctement vers la section.
- Aucun avis / stat inventé, aucune promesse absolue, aucun composant supprimé.

## Compte rendu prévu à la fin de l'implémentation

- Liste exacte des 7 fichiers touchés.
- Résumé visuel avant/après (2 screenshots).
- Vérifications Playwright effectuées.
- Rappel des dépendances restantes pour LOT 2 (filtres date/convives/événement sur `ChefDiscovery`).

---

**Prêt à implémenter dès le passage en build mode.**

## LOT 2 — Découverte & Fiche chef (ajusté)

### 1. Vérifications préalables (déjà réalisées)
Schéma confirmé via `information_schema` :
- `chef_profiles` : `price_from` (numeric), `years_experience` (int), `verified_at` (timestamptz), `travel_radius_km` (int), `cuisine_types` (array), `location` (text).
- `reviews` : `reviewee_id`, `rating`, `comment`, `booking_id`, `created_at` (déjà utilisés).
- `menus` (+`is_published`) → `menu_items` → `menu_item_photos.photo_url` : chaîne exploitable pour la galerie via un seul select imbriqué.
- `bookings.status` est un enum USER-DEFINED. La lecture publique via RLS n'autorise pas un `count` cross-chef fiable → **le compteur « prestations réalisées » est retiré** du bloc réassurance (pas de contournement RLS, pas de nouvelle fonction SQL).
- Pas de « score de recommandation » stocké → tri par défaut renommé **« Mieux notés »**.

Aucune migration, aucune nouvelle fonction, aucune modification RLS.

### 2. Fichiers touchés (liste exhaustive)

**Créés**
- `src/components/chef/ChefGallery.tsx`
- `src/components/chef/StickyBookingBar.tsx`
- `src/hooks/useMergedSearchParams.ts` (helper local pour setParams fusionnés + suppression des valeurs par défaut)

**Modifiés**
- `src/pages/ChefDiscovery.tsx`
- `src/pages/ChefProfile.tsx`

Aucun autre fichier ne sera touché. Si une dépendance imprévue apparaît, je m'arrête et je signale.

### 3. `ChefDiscovery.tsx`
- Ajout des filtres : budget max (`price_from`), expérience min (`years_experience`), vérifié uniquement (`verified_at IS NOT NULL`), note minimum (post-fetch, aucune colonne stockée).
- Tri par défaut **« Mieux notés »** appliqué côté client sur les résultats déjà enrichis :
  1. `verified_at IS NOT NULL` en premier,
  2. `review_count` décroissant,
  3. `avg_rating` décroissant,
  4. nulls (sans avis / sans prix) en dernier.
- Options de tri visibles : Mieux notés (défaut) · Prix croissant · Expérience.
- Query params : `ville`, `cuisine`, `budget_max`, `experience_min`, `verified`, `note_min`, `tri`. Le tri par défaut n'est jamais écrit dans l'URL ; un filtre revenu à sa valeur par défaut est supprimé.
- Helper `useMergedSearchParams` : merge unique par action utilisateur, `replace: true`, comparaison stricte pour éviter les re-renders et les appels Supabase inutiles.
- Chips actives supprimables + compteur de résultats + CTA « Réinitialiser » dans l'état vide.
- Fallbacks : « Sur devis » si `price_from` null ; « Nouveau » si `review_count = 0` ; badge expérience masqué si null.
- Restauration du scroll : **reportée**. Elle nécessiterait de toucher au router / à un store global (hors périmètre). Signalée dans le compte rendu.

### 4. `ChefProfile.tsx`
- Fil d'ariane `Accueil › Chefs › Nom`.
- Note synthétique renforcée dans le hero, **masquée si `reviews.length === 0`**.
- Insertion de `<ChefGallery chefId={id} fallbackAvatarUrl={profile.avatar_url} />` en tête de contenu.
- Onglets internes légers `À propos · Menus · Photos · Avis` (ancres + scroll-spy), tabs sticky mobile.
- Bloc réassurance : vérifié, années d'expérience, rayon d'intervention. **Pas** de compteur de prestations (RLS).
- Section Avis : chargement unique (déjà fait dans `fetchChefData`), limité à 6 avis affichés avec bouton « Voir plus » local (pas de refetch). Répartition 5→1 étoiles et note moyenne **uniquement si `reviews.length > 0`**. Sélection des colonnes réduite (`rating, comment, created_at`).
- Aucun refetch au changement d'onglet (les onglets ne font que scroller/afficher).

### 5. `ChefGallery.tsx` (nouveau)
- **Une seule requête** : `menus` (chef_id, is_published) → `menu_items(id)` → `menu_item_photos(photo_url, position)`, aplatie côté client, `slice(0, 12)`.
- Layout Airbnb : 1 grande photo à gauche + 4 vignettes à droite + bouton « Voir toutes les photos » (n>5).
- Lightbox = `Dialog` shadcn (déjà présent) + navigation flèches ← → et touches clavier. **Zéro nouvelle dépendance NPM.**
- Fallback : si 0 photo de plat → affiche uniquement `fallbackAvatarUrl` en une seule tuile, sans duplication ; si aussi absente, composant entier masqué.
- Accessibilité : `alt` par photo, `Dialog` focus-trap natif, boutons avec `aria-label`.

### 6. `StickyBookingBar.tsx` (nouveau)
- Confirmé via lecture de `BookingFlow.tsx` : le tunnel commence par **date + heure + convives + occasion** (step 1) puis sélection de menu (step 2). Le CTA final soumet une **demande** (bookings), pas un devis Stripe immédiat.
- Wording retenu : **« Vérifier les disponibilités »** (correspond à la 1re étape date), cohérent avec la consigne.
- Visible `lg:hidden`, apparaît après ~300 px de scroll, `pb-[env(safe-area-inset-bottom)]`, ombre haute légère.
- Contenu : « Dès Xx€/pers. » (masqué si null) + bouton pleine largeur → `/booking/:id`.
- Padding-bottom ajouté sur `<main>` mobile pour ne masquer aucun contenu.

### 7. Non-modifications
- `HomeSearchBar.tsx` : **inchangé** (pas de `tri=` ajouté).
- `Navbar.tsx`, `BookingFlow.tsx`, RLS, schéma, auth, routes, Stripe : **non touchés**.

### 8. Vérifications post-implémentation
- `tsgo` (typecheck).
- Test manuel : filtres seuls, combinés, retour fiche → liste (URL préservée), profil sans prix / sans photo / sans avis, galerie clavier + mobile, sticky bar ne masque rien.
- Compte rendu final : liste des requêtes Supabase ajoutées (1 pour la galerie ; sélection réduite pour reviews), limites RLS rencontrées (compteur prestations retiré, restauration scroll reportée).
- Aucune tâche LOT 3 entamée.

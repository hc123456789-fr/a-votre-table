

## Plan : Structure de menus complets pour les chefs

### Contexte actuel

La table `chef_menus` existante stocke des plats individuels (entrée, plat, dessert…) sans notion de menu complet. Le besoin est de permettre aux chefs de créer des **menus complets** (ex: "Menu Provençal à 65€/pers") contenant plusieurs plats détaillés avec photos.

### Nouvelle structure de données

**Table `menus`** — Le menu complet publié par le chef :
- `id`, `chef_id`, `title` (ex: "Menu Terre & Mer"), `description`, `price_per_person` (numeric), `cover_photo_url`, `is_published` (boolean, default false), `created_at`, `updated_at`

**Table `menu_items`** — Les plats composant chaque menu :
- `id`, `menu_id` (FK → menus), `category` (réutilise l'enum `menu_category` existant : entree, plat, dessert, amuse_bouche, fromage), `name`, `description`, `photo_url`, `position` (integer pour l'ordre), `created_at`

**Storage bucket** `menu-photos` (public) pour stocker les photos uploadées par les chefs.

### Politiques de sécurité (RLS)

- **SELECT** : tout le monde peut voir les menus publiés (`is_published = true`)
- **INSERT/UPDATE/DELETE** : uniquement le chef propriétaire (`chef_id = auth.uid()`)
- Idem pour `menu_items` via jointure sur `menus.chef_id`
- Storage : les chefs authentifiés peuvent uploader dans leur dossier, lecture publique

### Modifications côté interface

1. **Dashboard Chef — nouvel onglet "Menus"** : 
   - Liste des menus existants (publiés / brouillons)
   - Formulaire de création/édition d'un menu : titre, description, prix, photo de couverture
   - Pour chaque menu : ajout/suppression de plats par catégorie avec nom, description et upload photo
   - Toggle publier/dépublier

2. **Profil Chef (`ChefProfile.tsx`)** :
   - Remplacer la section actuelle "Exemples de menus" (basée sur `chef_menus`) par l'affichage des nouveaux menus complets
   - Chaque menu affiché en carte avec photo de couverture, titre, prix, et liste des plats par catégorie avec leurs photos

3. **Page Découverte Chefs (`ChefDiscovery.tsx`)** :
   - Afficher le nombre de menus disponibles sur chaque carte chef

### Fichiers concernés

- **Migration SQL** : création des tables `menus`, `menu_items`, bucket `menu-photos`, RLS
- `src/pages/dashboard/ChefDashboard.tsx` : ajout onglet "Menus" avec CRUD complet
- `src/pages/ChefProfile.tsx` : refonte section menus pour afficher les nouveaux menus
- Éventuellement `src/pages/ChefDiscovery.tsx` pour le compteur de menus

### Ordre d'exécution

1. Migration DB (tables + bucket + RLS)
2. Dashboard Chef — onglet Menus (CRUD + upload photos)
3. Profil Chef — affichage des menus complets
4. Ajustements sur la page découverte


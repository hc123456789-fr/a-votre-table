

## Plan : 3 changements majeurs

### 1. Nouvelle palette de couleurs — Tons boisés, noirs, vert nature

Refonte complète des CSS variables dans `src/index.css` (light et dark) :

- **Background** : crème foncé / bois clair (`hsl(30, 15%, 92%)`)
- **Foreground** : noir profond / charbon (`hsl(20, 15%, 12%)`)
- **Card** : beige boisé plus soutenu
- **Primary** : brun foncé / noir-brun (`hsl(25, 30%, 15%)`)
- **Accent** : vert nature (style feuille/olive) (`hsl(120, 25%, 35%)`) au lieu du terracotta actuel
- **Muted** : tons sable/bois moyens
- **Border** : brun moyen

L'idée : remplacer le terracotta par du vert nature, assombrir le fond légèrement pour meilleure lisibilité, garder la chaleur avec des bruns boisés.

**Fichiers modifiés** : `src/index.css`, potentiellement `tailwind.config.ts` pour renommer/ajouter les tokens couleur.

### 2. Remplacer le bloc Testimonials par une galerie de prestations

Supprimer le composant `Testimonials` de la homepage et le remplacer par un nouveau composant `PrestationsGallery` qui affiche les photos de prestations fournies (IMG_3944.jpeg + IMG_3945.HEIC).

- Copier les images uploadées dans `src/assets/`
- Créer `src/components/PrestationsGallery.tsx` : grille de photos avec titre "Nos prestations" et animation au scroll
- Remplacer `<Testimonials />` par `<PrestationsGallery />` dans `Index.tsx`

Note : l'utilisateur a mentionné qu'il donnera d'autres photos — on commence avec celles fournies et la structure sera extensible.

### 3. Créer une page Contact

- Nouveau fichier `src/pages/Contact.tsx` avec formulaire (nom, email, message) et l'adresse `avotretable.chefadomicile@gmail.com` affichée
- Utiliser `mailto:` pour le lien email + formulaire visuel
- Ajouter la route `/contact` dans `App.tsx`
- Ajouter le lien "Contact" dans la Navbar et le Footer

### Ordre d'exécution

1. Refonte des couleurs (index.css + tailwind.config.ts)
2. Copie des images + composant PrestationsGallery + mise à jour Index.tsx
3. Page Contact + route + navigation


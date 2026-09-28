# Refonte UX de l’espace extra

## Résultat attendu
Transformer la première vue Extra en tableau de bord premium et pédagogique, tout en conservant strictement les données, requêtes, routes et actions existantes.

## Mise en œuvre
1. **Accueil Tableau de bord**
   - Ajouter un onglet initial « Tableau de bord ».
   - Calculer localement la progression uniquement à partir de la photo, bio, compétences, niveau, taux horaire et CV déjà chargés. Les candidatures restent un indicateur d’activité séparé.
   - Afficher exactement cinq indicateurs : **Missions disponibles**, **Candidatures envoyées**, **Missions acceptées**, **Revenus** et **Missions terminées**.
   - Calculer chaque indicateur uniquement depuis les données déjà chargées. Lorsqu’un calcul fiable est impossible, afficher **« Aucune donnée pour le moment »** sans ajouter de nouvelle requête.
   - Ajouter les trois raccourcis, la frise pédagogique en cinq étapes et un conseil local déterminé par le premier élément de profil manquant.

2. **États vides guidés**
   - Réutiliser le composant d’état vide existant pour Missions et Candidatures.
   - Ajouter l’encart pédagogique Revenus sans masquer les indicateurs existants.
   - Adapter l’état vide de Messages avec le texte demandé, sans modifier ses appels.

3. **Profil**
   - Ajouter la progression en tête du profil, sans compter les disponibilités.
   - Répartir les champs existants dans cinq sections : Informations personnelles, Présentation, Compétences, Informations professionnelles et Galerie.
   - Intégrer le CV avec le taux horaire dans les informations professionnelles, et les photos dans la Galerie.
   - Conserver tous les uploads et le bouton Enregistrer avec leurs comportements actuels.

4. **Missions, candidatures et revenus**
   - Renforcer la hiérarchie visuelle des cartes avec les informations déjà chargées : rôle/titre, date, lieu, rémunération, durée et statut.
   - Moderniser les cartes statistiques sans changer leurs calculs.

5. **Navigation et vérification**
   - Conserver tous les onglets, ajouter seulement les badges non nuls issus des candidatures déjà chargées, et affiner les états actifs.
   - Mutualiser autant que possible les composants visuels équivalents avec l’espace Chef : progression, statistiques, états vides, actions rapides et badges, sans modifier les comportements propres à chaque espace.
   - Vérifier les vues vides et renseignées par inspection locale, puis tester ordinateur et mobile, navigation, profil et actions existantes.

## Fichiers concernés
- `src/pages/dashboard/ExtraDashboard.tsx`
- `src/components/ChatPanel.tsx` pour le seul texte d’état vide partagé
- Composants de présentation ciblés sous `src/components/dashboard/` si nécessaire
- `AGENTS.md` pour consigner la règle d’architecture côté interface

## Hors périmètre
Aucune migration, requête, route, authentification, règle de sécurité, dépendance, paiement ou logique métier ne sera modifiée.

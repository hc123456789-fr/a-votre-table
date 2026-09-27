# Refonte UX de l’espace chef

## Objectif
Transformer l’espace chef en tableau de bord premium, pédagogique et plus vivant, sans modifier les données, les paiements, les droits d’accès, les parcours métier ni les appels existants.

## Périmètre confirmé
- Conserver la direction artistique actuelle : blanc, charbon, vert de marque, Playfair Display et DM Sans.
- Ne pas ajouter la duplication de menu, car elle nécessiterait une nouvelle logique métier.
- Afficher uniquement les badges calculables avec les données déjà chargées : demandes de réservation et candidatures extras.
- Ajouter une section visuelle « Disponibilités » sans calendrier, sans lecture de données et sans logique métier, structurée pour accueillir plus tard cette fonctionnalité.

## 1. Nouvelle page Tableau de bord
- Ajouter « Tableau de bord » comme première vue et vue initiale de l’espace chef.
- Organiser la page dans cet ordre : progression du profil ; demandes / réservations ; menus ; revenus ; raccourcis d’action.
- Afficher le pourcentage de complétion, les menus publiés, les brouillons, les demandes en attente, les réservations confirmées et les revenus à partir des données déjà chargées.
- Ajouter les raccourcis « Créer un menu », « Publier une mission » et « Compléter mon profil ».
- Clarifier la hiérarchie du menu latéral et de la navigation mobile sans retirer les onglets existants.
- Ajouter les badges non nuls sur « Demandes » et « Extras » uniquement.
- Harmoniser titres, espacements, bordures, ombres et états de chargement avec les composants existants.

## 2. États vides guidés
Créer un composant visuel réutilisable pour remplacer les messages isolés dans :
- Demandes : explication profil + menu, action « Compléter mon profil » si nécessaire.
- Réservations : texte rassurant et parcours visuel « Publier un menu → Recevoir une demande → Confirmer → Être payé ».
- Menus : explication et action « Créer un menu ».
- Extras : explication et action « Publier une mission ».
- Revenus : conserver le panneau de paiement et les indicateurs, puis ajouter un encart guidé avec action « Créer un menu » lorsque le chef débute.

Les illustrations seront des compositions légères d’icônes existantes, sans image générée et sans nouvelle dépendance.

## 3. Progression du profil
Ajouter en tête de l’onglet Profil une carte avec :
- pourcentage calculé côté interface à partir des données déjà disponibles ;
- barre de progression ;
- checklist : Photo de profil, Présentation / Bio, Ville, Prestations proposées, Au moins un menu publié, Compte de paiement ;
- ne pas compter les disponibilités ;
- afficher la vérification d’identité comme étape future uniquement si un état fiable est déjà disponible, sans l’intégrer artificiellement au pourcentage ;
- éléments incomplets cliquables vers leur section ou onglet correspondant.

Le statut du compte de paiement sera exposé par le composant de paiement existant, sans modifier son fonctionnement. Le calcul est purement indicatif et n’est pas enregistré.

## 4. Profil découpé en sections
Réorganiser le formulaire existant, sans supprimer ni ajouter de champ :
- Informations personnelles : photo, phrase d’accroche, ville et accès clair à la bio afin de conserver une présentation humaine du chef.
- Votre activité : spécialité, prix, rayon et prestations.
- Vos spécialités : types de cuisine, régimes, services complémentaires et types d’événement.
- Présentation : bio, parcours et années d’expérience en lecture si non modifiable actuellement.
- Disponibilités : placeholder « À compléter » / « Aucune disponibilité renseignée », sans calendrier, requête ou action fonctionnelle.

Conserver un seul bouton d’enregistrement et la sauvegarde actuelle. Renommer les libellés demandés et ajouter les aides courtes.

## 5. Sélecteurs en puces
- Conserver la sélection multiple et les mêmes valeurs.
- État sélectionné : fond vert très clair, bordure verte, texte vert foncé via les tokens existants.
- État non sélectionné : fond blanc, bordure légère, interaction discrète.
- Mutualiser leur présentation dans un petit composant réutilisable.

## 6. Assistant de création de menu
Transformer la fenêtre actuelle en quatre étapes, en conservant exactement le même état, les mêmes champs, validations, photos et sauvegarde finale :
1. Informations générales.
2. Photo.
3. Composition.
4. Publication.

Ajouter :
- indicateur d’étapes ;
- boutons Précédent / Continuer ;
- validation locale de l’étape avant progression ;
- bouton final existant uniquement à l’étape Publication ;
- conservation des saisies lors des allers-retours.

## 7. Liste des menus
Faire évoluer les cartes existantes pour mieux afficher :
- résumé au-dessus de la liste : menus publiés et brouillons ;
- photo, nom, prix, minimum et maximum de personnes, nombre de plats et statut ;
- date de dernière modification uniquement depuis `updated_at`, déjà inclus par la requête actuelle `select("*")` ; aucun appel ou calcul supplémentaire ;
- actions Modifier et Supprimer, plus le contrôle de publication déjà existant ;
- aucune action « Dupliquer ».

## Fichiers prévus
### Modifiés
- `src/pages/dashboard/ChefDashboard.tsx`
- `src/components/dashboard/ChefMenuManager.tsx`
- `src/components/dashboard/MenuFormDialog.tsx`
- `src/components/dashboard/ChefPayoutSetup.tsx` — uniquement pour transmettre son état visuel de connexion au calcul de progression.

### Créés
- `src/components/dashboard/GuidedEmptyState.tsx`
- `src/components/dashboard/ProfileProgress.tsx`
- `src/components/dashboard/ProfileSection.tsx`
- `src/components/dashboard/SelectableChips.tsx`

## Contraintes techniques
- Aucun changement de schéma, migration, règle d’accès, fonction distante, paiement, authentification ou route.
- Aucune modification ni ajout de requête métier ; la section Disponibilités reste entièrement visuelle.
- Aucun nouveau paquet.
- Les actions de checklist changent uniquement l’onglet actif ou font défiler vers une section existante.
- Les composants restent accessibles au clavier, avec libellés explicites et états de progression annoncés.

## Vérifications
- Tester avec un profil incomplet puis complet, sans menu puis avec plusieurs menus, et avec ou sans demandes.
- Vérifier les quatre étapes du menu en création et modification, y compris erreurs, photos et publication.
- Vérifier les vues ordinateur et mobile, notamment la navigation basse, les cartes et la fenêtre du menu.
- Confirmer que les appels de paiement et les actions Accepter/Refuser restent inchangés.
- Contrôler la construction du site et les erreurs d’exécution après les modifications.

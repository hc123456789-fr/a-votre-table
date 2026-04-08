

## Plan: Notifications admin par email

### Objectif

Recevoir un email à `avotretable.chefadomicile@gmail.com` à chaque fois que :
1. Un **client fait une demande de prestation** (booking)
2. Un **chef s'inscrit**
3. Un **extra s'inscrit**
4. Un **chef publie un menu**
5. Un **chef poste une mission d'extra** (job posting)

### Architecture

Une seule Edge Function `admin-notify` qui reçoit un type d'événement + des données, et envoie un email formaté via l'API Lovable AI (modèle pour générer le contenu) ou plus simplement un email HTML brut envoyé via l'infrastructure email Lovable.

Cependant, comme il n'y a pas encore de domaine email configuré sur le projet, il faudra d'abord mettre en place l'infrastructure email (domaine + envoi).

### Étapes

**1. Configurer le domaine email**
- Ouvrir le dialog de configuration du domaine email pour que vos emails partent de votre propre domaine (ou un sous-domaine).

**2. Mettre en place l'infrastructure email**
- Créer les tables de queue, les fonctions de traitement, et le cron job nécessaires à l'envoi fiable d'emails.

**3. Scaffolder les emails transactionnels**
- Mettre en place la Edge Function `send-transactional-email` + les templates React Email.

**4. Créer 5 templates d'email de notification admin**
- `admin-new-booking` — Nouvelle demande de prestation (date, nb convives, occasion, chef, client)
- `admin-chef-signup` — Inscription chef (nom, email)
- `admin-extra-signup` — Inscription extra (nom, email)
- `admin-menu-published` — Menu publié (titre, prix, chef)
- `admin-job-posted` — Mission extra publiée (titre, rôle, date, lieu, chef)

Chaque template sera en français, sobre et informatif, avec les couleurs de la marque.

**5. Brancher les appels d'envoi dans le code existant**

Ajouter un appel `supabase.functions.invoke('send-transactional-email', ...)` après chaque action réussie :

| Fichier | Événement | Template |
|---|---|---|
| `src/pages/BookingFlow.tsx` | Après insert booking réussi | `admin-new-booking` |
| `src/pages/auth/Signup.tsx` | Après signup + assign_role chef | `admin-chef-signup` |
| `src/pages/auth/Signup.tsx` | Après signup + assign_role extra | `admin-extra-signup` |
| `src/components/dashboard/ChefMenuManager.tsx` | Après insert/publish menu | `admin-menu-published` |
| `src/pages/PostJob.tsx` | Après insert job_posting réussi | `admin-job-posted` |

L'adresse destinataire sera toujours `avotretable.chefadomicile@gmail.com`.

**6. Déployer et tester**
- Déployer les Edge Functions
- Vous pourrez ensuite tester chaque flux (inscription chef, inscription extra, demande de booking, publication menu, publication mission) et vérifier que l'email arrive bien dans la boîte Gmail

### Prérequis

La première étape nécessite que vous configuriez un domaine email via le dialog intégré. Avez-vous un nom de domaine (ex: avotretable.fr) que vous souhaitez utiliser pour l'envoi ?


# Facturo — Application de Gestion des Factures

Projet universitaire — Génie Informatique  
Développé avec React JS, Material UI, Firebase et JSON Server.

---

## Objectif du projet

Facturo est une application web de gestion des factures destinée aux petites et moyennes entreprises.  
Elle permet à une équipe comptable de créer des factures, suivre les paiements, gérer les clients et les articles.  
Un administrateur peut valider ou rejeter les factures et consulter un tableau de bord avec des statistiques réelles.

---

## Technologies utilisées

| Technologie | Rôle |
|---|---|
| React JS | Framework frontend (composants, état, navigation) |
| Material UI (MUI) | Bibliothèque de composants UI |
| Firebase Authentication | Connexion / déconnexion des utilisateurs |
| Firebase Realtime Database | Stockage des clients et factures |
| JSON Server | API REST locale pour articles, catégories, paramètres |
| jsPDF + jspdf-autotable | Génération de factures PDF |
| Recharts | Graphiques du tableau de bord |
| React Router DOM | Navigation entre les pages |
| Axios | Appels HTTP vers JSON Server |

---

## Architecture des dossiers

```
src/
├── components/           ← Composants réutilisables
│   ├── layout/           ← Sidebar, Navbar, Layout principal
│   ├── dashboard/        ← KpiCard, GraphiqueMensuel
│   ├── factures/         ← BadgeStatut
│   └── common/           ← ProtectedRoute, LoadingSpinner, ConfirmDialog
│
├── pages/                ← Pages de l'application
│   ├── LoginPage.jsx     ← Page de connexion
│   ├── user/             ← Pages comptable (Dashboard, Clients, Factures, Paiements)
│   └── admin/            ← Pages admin (Dashboard, Articles, Catégories, Validation)
│
├── services/             ← Couche d'accès aux données
│   ├── authService.js    ← Firebase Authentication
│   ├── firebaseService.js← Firebase Realtime Database (clients, factures)
│   └── jsonService.js    ← JSON Server via Axios (articles, catégories)
│
├── contexts/             ← Contextes React (état global)
│   ├── AuthContext.jsx   ← Utilisateur connecté + rôle
│   └── NotificationContext.jsx ← Snackbars globaux
│
├── utils/                ← Fonctions utilitaires
│   ├── calculFacture.js  ← 4 méthodes de calcul des factures
│   ├── generatePDF.js    ← Génération PDF avec jsPDF
│   └── formatters.js     ← Formatage dates, montants, labels
│
├── routes/
│   └── AppRoutes.jsx     ← Toutes les routes avec protection
│
├── firebase.js           ← Initialisation Firebase
└── App.js                ← Point d'entrée, thème MUI, contextes
```

---

## Rôle de Firebase

Firebase fournit deux services dans ce projet :

### 1. Firebase Authentication
- Gère la connexion et la déconnexion des utilisateurs
- Utilise email + mot de passe (pas de comptes de démo visibles)
- Retourne un `uid` unique pour chaque utilisateur
- Fichier : `src/services/authService.js`

### 2. Firebase Realtime Database
- Base de données NoSQL en temps réel
- Stocke les **clients** et les **factures**
- Chaque enregistrement a une clé générée automatiquement par Firebase (`push()`)
- Fichier : `src/services/firebaseService.js`

Structure dans Firebase :
```
{
  "clients": { "id_auto": { "nom": "...", "email": "..." } },
  "factures": { "id_auto": { "numero": "FAC-2026-0001", "statut": "en_attente" } },
  "utilisateurs": { "uid": { "nom": "...", "role": "user" } }
}
```

---

## Rôle de JSON Server

JSON Server simule une vraie API REST à partir du fichier `db.json`.  
Il est utilisé pour les **données de référence** qui changent peu :
- Articles (désignation, prix, catégorie)
- Catégories (nom, taux de TVA)
- Paramètres de l'entreprise (nom, adresse, ICE)

JSON Server expose automatiquement ces routes :
- `GET /articles` — liste des articles
- `POST /articles` — ajouter un article
- `PUT /articles/:id` — modifier un article
- `DELETE /articles/:id` — supprimer un article
- Idem pour `/categories` et `/parametres`

Fichier : `src/services/jsonService.js`

---

## Rôle de jsPDF

jsPDF génère des fichiers PDF directement dans le navigateur, sans serveur.  
Le plugin `jspdf-autotable` crée des tableaux formatés automatiquement.

Le PDF contient :
1. En-tête avec le nom de l'entreprise
2. Numéro et date de la facture
3. Informations du client
4. Tableau des articles (désignation, quantité, prix, total)
5. Récapitulatif HT / TVA / TTC
6. Zones de signature

Fichier : `src/utils/generatePDF.js`

---

## Fonctionnement de l'authentification

1. L'utilisateur saisit email + mot de passe sur `/login`
2. `authService.js` appelle Firebase Auth (`signInWithEmailAndPassword`)
3. Firebase retourne un objet utilisateur avec son `uid`
4. Le `uid` est utilisé pour lire le profil dans Firebase DB (`/utilisateurs/{uid}`)
5. Le profil contient le rôle : `"user"` ou `"admin"`
6. `AuthContext` stocke ces informations et les rend disponibles partout
7. `ProtectedRoute` vérifie le rôle avant d'afficher une page

---

## Fonctionnement du CRUD

### CRUD Firebase (Clients, Factures)
- **Créer** : `push(ref, donnees)` — génère une clé unique automatiquement
- **Lire** : `get(ref)` puis `.val()` pour extraire les données
- **Modifier** : `update(ref, donnees)` — met à jour uniquement les champs fournis
- **Supprimer** : `remove(ref)` — supprime l'enregistrement

### CRUD JSON Server (Articles, Catégories)
- **Créer** : `axios.post('/articles', donnees)`
- **Lire** : `axios.get('/articles')`
- **Modifier** : `axios.put('/articles/:id', donnees)`
- **Supprimer** : `axios.delete('/articles/:id')`

---

## Les 4 méthodes de calcul des factures

Toutes implémentées dans `src/utils/calculFacture.js` :

### Méthode 1 — HT + TVA uniforme
```
Total HT  = somme(quantite × prix_unitaire)
TVA       = Total HT × 20%
Total TTC = Total HT + TVA
```

### Méthode 2 — Remise par ligne
```
Sous-total = quantite × prix_unitaire
Total ligne = Sous-total × (1 - remise% / 100)
Total HT  = somme(Total ligne)
Total TTC = Total HT + TVA 20%
```

### Méthode 3 — Remise globale
```
Total HT brut = somme(quantite × prix_unitaire)
Remise        = Total HT × remise_globale%
Total HT net  = Total HT - Remise
Total TTC     = Total HT net + TVA 20%
```

### Méthode 4 — TVA par catégorie
```
Informatique : TVA 20%
Services     : TVA 10%
Formation    : TVA 0%
Total TTC = somme(sous_total + TVA_specifique par ligne)
```

---

## Fonctionnement du tableau de bord

Le dashboard calcule tous les KPIs à partir des **vraies données Firebase** :
- Nombre total de factures
- Montant encaissé (factures avec statut "payee")
- Factures en attente / rejetées
- Montant moyen par facture
- Clients uniques facturés

Le graphique mensuel (Recharts) agrège les montants par mois pour l'année en cours.

---

## Profils utilisateurs

### Utilisateur (Comptable)
- Se connecte via email + mot de passe
- Gère ses propres clients et factures
- Génère des PDFs
- Suit ses paiements

### Administrateur
- Gère les articles et catégories dans JSON Server
- Valide ou rejette les factures dans Firebase
- Consulte le dashboard global de toutes les factures

---

## Comptes de connexion

| Rôle | Email | Mot de passe |
|------|-------|-------------|
| Administrateur | admin@facturo.ma | Admin1234 |
| Comptable | user@facturo.ma | User1234 |

---

## Installation et lancement

### Prérequis
- Node.js (version 18 ou supérieure)
- Un projet Firebase avec Authentication et Realtime Database activés

### Étapes

**1. Installer les dépendances** (utiliser yarn car npm v11 est incompatible avec certaines dépendances)
```bash
cd facturo
npx yarn
```

**2. Configurer Firebase**  
Modifier `src/firebase.js` avec tes propres clés Firebase :
```js
const firebaseConfig = {
  apiKey: "...",
  authDomain: "...",
  databaseURL: "...",
  projectId: "...",
  // ...
};
```

**3. Créer les comptes utilisateurs dans Firebase**  
Dans la console Firebase > Authentication > Ajouter un utilisateur :
- Un compte admin : `admin@facturo.ma`
- Un compte user : `user@facturo.ma`

Ensuite dans Firebase Realtime Database, créer les profils :
```json
{
  "utilisateurs": {
    "UID_DE_ADMIN": { "nom": "Admin Principal", "role": "admin" },
    "UID_DE_USER": { "nom": "Ali Benali", "role": "user" }
  }
}
```

**4. Lancer JSON Server** (dans un terminal séparé)
```bash
npm run server
```
JSON Server sera disponible sur `http://localhost:3001`

**5. Lancer l'application React**
```bash
npm start
```
L'application s'ouvre sur `http://localhost:3000`

> **Important** : lancer `npx yarn` une seule fois avant `npm start` (compatibilité npm v11).

---

## Règles Firebase Realtime Database

Dans la console Firebase, configurer les règles :
```json
{
  "rules": {
    ".read": "auth != null",
    ".write": "auth != null"
  }
}
```

---

## Structure des données Firebase

### Collection `clients`
```json
{
  "id_firebase": {
    "nom": "Entreprise ABC",
    "email": "contact@abc.ma",
    "telephone": "0600000000",
    "adresse": "Casablanca, Maroc",
    "ice": "001234567000000",
    "dateCreation": "2026-06-16T10:00:00.000Z",
    "creePar": "uid_utilisateur"
  }
}
```

### Collection `factures`
```json
{
  "id_firebase": {
    "numero": "FAC-2026-4521",
    "clientId": "id_client",
    "nomClient": "Entreprise ABC",
    "methodeCalcul": "methode1",
    "statut": "en_attente",
    "typeVirement": "virement_bancaire",
    "dateCreation": "2026-06-16T10:00:00.000Z",
    "dateDepot": "2026-06-16",
    "dateEcheance": "2026-07-16",
    "dateEncaissement": null,
    "lignes": [
      {
        "articleId": "art_001",
        "designation": "Laptop Dell",
        "quantite": 2,
        "prixUnitaire": 8000,
        "categorieId": "cat_info",
        "remiseLigne": 0
      }
    ],
    "totalHT": 16000,
    "tva": 3200,
    "tauxTVA": 20,
    "remise": 0,
    "remiseGlobale": 0,
    "totalTTC": 19200,
    "creePar": "uid_utilisateur",
    "valideePar": null
  }
}
```

---

*Projet développé dans le cadre du cours de développement web — Génie Informatique*

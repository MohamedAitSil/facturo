// ============================================================
// firebaseService.js — Service Firebase Realtime Database
// Ce fichier gère toutes les opérations CRUD sur Firebase :
// - Clients : ajout, modification, suppression, lecture
// - Factures : ajout, modification, lecture, statut
// - Utilisateurs : lecture du profil
// ============================================================

import {
  ref,
  get,
  set,
  push,
  update,
  remove,
  query,
  orderByChild
} from "firebase/database";
import { database } from "../firebase";

// ===========================================================
// SECTION CLIENTS
// ===========================================================

// ----------------------------------------------------------
// Récupérer tous les clients depuis Firebase
// Retourne un tableau d'objets client avec leur id Firebase
// ----------------------------------------------------------
export const getClients = async () => {
  const refClients = ref(database, "clients");
  const snapshot = await get(refClients);

  if (!snapshot.exists()) return [];

  // Transformer l'objet Firebase en tableau avec les ids
  const donnees = snapshot.val();
  return Object.keys(donnees).map((cle) => ({
    id: cle,
    ...donnees[cle]
  }));
};

// ----------------------------------------------------------
// Récupérer un seul client par son id Firebase
// ----------------------------------------------------------
export const getClientParId = async (id) => {
  const refClient = ref(database, `clients/${id}`);
  const snapshot = await get(refClient);

  if (!snapshot.exists()) return null;
  return { id, ...snapshot.val() };
};

// ----------------------------------------------------------
// Ajouter un nouveau client dans Firebase
// push() génère automatiquement une clé unique
// Retourne l'id généré par Firebase
// ----------------------------------------------------------
export const ajouterClient = async (donnees) => {
  const refClients = ref(database, "clients");
  const nouvelleRef = await push(refClients, {
    ...donnees,
    dateCreation: new Date().toISOString()
  });
  return nouvelleRef.key;
};

// ----------------------------------------------------------
// Modifier un client existant
// update() ne remplace que les champs fournis (pas tout l'objet)
// ----------------------------------------------------------
export const modifierClient = async (id, donnees) => {
  const refClient = ref(database, `clients/${id}`);
  await update(refClient, {
    ...donnees,
    dateModification: new Date().toISOString()
  });
};

// ----------------------------------------------------------
// Supprimer un client par son id
// ----------------------------------------------------------
export const supprimerClient = async (id) => {
  const refClient = ref(database, `clients/${id}`);
  await remove(refClient);
};

// ===========================================================
// SECTION FACTURES
// ===========================================================

// ----------------------------------------------------------
// Récupérer toutes les factures
// ----------------------------------------------------------
export const getFactures = async () => {
  const refFactures = ref(database, "factures");
  const snapshot = await get(refFactures);

  if (!snapshot.exists()) return [];

  const donnees = snapshot.val();
  return Object.keys(donnees).map((cle) => ({
    id: cle,
    ...donnees[cle]
  }));
};

// ----------------------------------------------------------
// Récupérer une facture par son id
// ----------------------------------------------------------
export const getFactureParId = async (id) => {
  const refFacture = ref(database, `factures/${id}`);
  const snapshot = await get(refFacture);

  if (!snapshot.exists()) return null;
  return { id, ...snapshot.val() };
};

// ----------------------------------------------------------
// Récupérer toutes les factures d'un client spécifique
// ----------------------------------------------------------
export const getFacturesParClient = async (clientId) => {
  const toutes = await getFactures();
  return toutes.filter((f) => f.clientId === clientId);
};

// ----------------------------------------------------------
// Créer une nouvelle facture dans Firebase
// Génère aussi le numéro de facture automatiquement
// ----------------------------------------------------------
export const creerFacture = async (donnees, prefixe = "FAC") => {
  // Générer un numéro de facture basé sur la date et un aléatoire
  const annee = new Date().getFullYear();
  const aleatoire = Math.floor(Math.random() * 9000) + 1000;
  const numero = `${prefixe}-${annee}-${aleatoire}`;

  const refFactures = ref(database, "factures");
  const nouvelleRef = await push(refFactures, {
    ...donnees,
    numero,
    statut: "en_attente",
    dateCreation: new Date().toISOString(),
    dateEncaissement: null,
    valideePar: null
  });
  return { id: nouvelleRef.key, numero };
};

// ----------------------------------------------------------
// Modifier une facture existante
// ----------------------------------------------------------
export const modifierFacture = async (id, donnees) => {
  const refFacture = ref(database, `factures/${id}`);
  await update(refFacture, {
    ...donnees,
    dateModification: new Date().toISOString()
  });
};

// ----------------------------------------------------------
// Changer le statut d'une facture (en_attente, payee, rejetee)
// Utilisé par l'admin pour valider ou rejeter
// ----------------------------------------------------------
export const changerStatutFacture = async (id, statut, adminUid) => {
  const refFacture = ref(database, `factures/${id}`);
  const miseAJour = {
    statut,
    valideePar: adminUid,
    dateMiseAJourStatut: new Date().toISOString()
  };

  // Si la facture est payée, on enregistre la date d'encaissement
  if (statut === "payee") {
    miseAJour.dateEncaissement = new Date().toISOString();
  }

  await update(refFacture, miseAJour);
};

// ----------------------------------------------------------
// Supprimer une facture
// ----------------------------------------------------------
export const supprimerFacture = async (id) => {
  const refFacture = ref(database, `factures/${id}`);
  await remove(refFacture);
};

// ===========================================================
// SECTION UTILISATEURS
// ===========================================================

// ----------------------------------------------------------
// Créer le profil d'un utilisateur dans la base de données
// Appelé après l'inscription ou la création d'un compte
// ----------------------------------------------------------
export const creerProfilUtilisateur = async (uid, donnees) => {
  const refUser = ref(database, `utilisateurs/${uid}`);
  await set(refUser, {
    ...donnees,
    dateCreation: new Date().toISOString()
  });
};

// ----------------------------------------------------------
// Récupérer le profil d'un utilisateur par son uid
// ----------------------------------------------------------
export const getProfilUtilisateur = async (uid) => {
  const refUser = ref(database, `utilisateurs/${uid}`);
  const snapshot = await get(refUser);

  if (!snapshot.exists()) return null;
  return { uid, ...snapshot.val() };
};

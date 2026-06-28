// ============================================================
// authService.js — Service d'authentification Firebase
// Ce fichier contient toutes les fonctions liées à l'authentification :
// connexion, déconnexion, et récupération du profil utilisateur.
// ============================================================

import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "firebase/auth";
import { ref, get } from "firebase/database";
import { auth, database } from "../firebase";

// ----------------------------------------------------------
// Fonction : connexion
// Connecte un utilisateur avec son email et mot de passe.
// Utilise Firebase Authentication.
// Retourne l'utilisateur connecté ou lance une erreur.
// ----------------------------------------------------------
export const connexion = async (email, motDePasse) => {
  const resultat = await signInWithEmailAndPassword(auth, email, motDePasse);
  return resultat.user;
};

// ----------------------------------------------------------
// Fonction : deconnexion
// Déconnecte l'utilisateur actuellement connecté.
// ----------------------------------------------------------
export const deconnexion = async () => {
  await signOut(auth);
};

// ----------------------------------------------------------
// Fonction : getProfilUtilisateur
// Récupère le profil complet d'un utilisateur depuis Firebase
// Realtime Database, en utilisant son uid (identifiant unique).
// Le profil contient : nom, email, rôle (user ou admin).
// ----------------------------------------------------------
export const getProfilUtilisateur = async (uid) => {
  const refUtilisateur = ref(database, `utilisateurs/${uid}`);
  const snapshot = await get(refUtilisateur);

  if (snapshot.exists()) {
    return snapshot.val();
  }
  // Si aucun profil trouvé, on retourne un rôle "user" par défaut
  return { role: "user" };
};

// ----------------------------------------------------------
// Fonction : ecouterChangementAuth
// Écoute les changements d'état d'authentification en temps réel.
// Appelée dans AuthContext pour savoir si l'utilisateur est connecté.
// Le callback reçoit l'utilisateur ou null si déconnecté.
// ----------------------------------------------------------
export const ecouterChangementAuth = (callback) => {
  return onAuthStateChanged(auth, callback);
};

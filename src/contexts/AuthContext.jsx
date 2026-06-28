// ============================================================
// AuthContext.jsx — Contexte d'authentification
// Ce contexte est disponible dans toute l'application.
// Il stocke l'utilisateur connecté et son rôle (user/admin).
// Tous les composants peuvent y accéder via useAuth().
// ============================================================

import React, { createContext, useContext, useState, useEffect } from "react";
import { ecouterChangementAuth, getProfilUtilisateur } from "../services/authService";

// Créer le contexte React
const AuthContext = createContext(null);

// ----------------------------------------------------------
// AuthProvider — Composant fournisseur du contexte
// À placer autour de toute l'application dans App.js.
// Écoute les changements d'authentification Firebase
// et met à jour l'état global.
// ----------------------------------------------------------
export const AuthProvider = ({ children }) => {
  // utilisateur : objet Firebase Auth (email, uid...)
  const [utilisateur, setUtilisateur] = useState(null);

  // profil : données depuis Firebase DB (nom, role...)
  const [profil, setProfil] = useState(null);

  // chargement : true pendant la vérification initiale
  const [chargement, setChargement] = useState(true);

  // useEffect : s'exécute une seule fois au montage du composant
  // Écoute les changements d'état d'authentification Firebase
  useEffect(() => {
    // ecouterChangementAuth retourne une fonction de nettoyage
    const arreterEcoute = ecouterChangementAuth(async (userFirebase) => {
      if (userFirebase) {
        // L'utilisateur est connecté — récupérer son profil
        setUtilisateur(userFirebase);
        try {
          const profilDB = await getProfilUtilisateur(userFirebase.uid);
          setProfil(profilDB);
        } catch (err) {
          // En cas d'erreur, profil de base
          setProfil({ role: "user" });
        }
      } else {
        // L'utilisateur est déconnecté
        setUtilisateur(null);
        setProfil(null);
      }
      // La vérification est terminée
      setChargement(false);
    });

    // Nettoyage : arrêter l'écoute quand le composant est démonté
    return () => arreterEcoute();
  }, []);

  // Valeur partagée avec tous les composants enfants
  const valeur = {
    utilisateur,       // Objet Firebase Auth
    profil,            // Profil depuis Firebase DB
    chargement,        // True pendant le chargement initial
    estConnecte: !!utilisateur,
    estAdmin: profil?.role === "admin",
    estUser: profil?.role === "user"
  };

  return (
    <AuthContext.Provider value={valeur}>
      {children}
    </AuthContext.Provider>
  );
};

// ----------------------------------------------------------
// Hook personnalisé useAuth
// Permet d'accéder facilement au contexte depuis n'importe
// quel composant : const { utilisateur, estAdmin } = useAuth();
// ----------------------------------------------------------
export const useAuth = () => {
  const contexte = useContext(AuthContext);
  if (!contexte) {
    throw new Error("useAuth doit être utilisé dans AuthProvider");
  }
  return contexte;
};

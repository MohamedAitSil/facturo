// ============================================================
// ProtectedRoute.jsx — Protection des routes
// Ce composant vérifie si l'utilisateur est connecté
// et s'il a le bon rôle avant d'afficher une page.
// Si non connecté → redirige vers /login
// Si mauvais rôle → redirige vers /dashboard
// ============================================================

import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { CircularProgress, Box } from "@mui/material";

// ----------------------------------------------------------
// Props :
//   - children  : le composant page à afficher si autorisé
//   - roleRequis : "admin" ou "user" (optionnel, si non fourni
//                  tout utilisateur connecté est autorisé)
// ----------------------------------------------------------
const ProtectedRoute = ({ children, roleRequis }) => {
  const { estConnecte, profil, chargement } = useAuth();

  // Pendant le chargement de la session, afficher un spinner
  if (chargement) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="100vh"
      >
        <CircularProgress />
      </Box>
    );
  }

  // Si l'utilisateur n'est pas connecté → rediriger vers Login
  if (!estConnecte) {
    return <Navigate to="/login" replace />;
  }

  // Si un rôle spécifique est requis et que l'utilisateur ne l'a pas
  if (roleRequis && profil?.role !== roleRequis) {
    // Un admin peut accéder aux pages user mais pas l'inverse
    if (roleRequis === "admin" && profil?.role !== "admin") {
      return <Navigate to="/dashboard" replace />;
    }
  }

  // Tout est bon, afficher la page demandée
  return children;
};

export default ProtectedRoute;

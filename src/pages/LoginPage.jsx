// ============================================================
// LoginPage.jsx — Page de connexion
// Permet à un utilisateur de se connecter avec son email
// et son mot de passe via Firebase Authentication.
// Redirige automatiquement selon le rôle (user/admin).
// ============================================================

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { connexion, getProfilUtilisateur } from "../services/authService";
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Alert,
  CircularProgress,
  Divider
} from "@mui/material";

const LoginPage = () => {
  const navigate = useNavigate();

  // États des champs du formulaire
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");

  // États de l'interface
  const [erreur, setErreur] = useState("");
  const [chargement, setChargement] = useState(false);

  // ----------------------------------------------------------
  // Gérer la soumission du formulaire de connexion
  // ----------------------------------------------------------
  const handleConnexion = async (e) => {
    e.preventDefault(); // Empêcher le rechargement de la page

    // Validation simple des champs
    if (!email || !motDePasse) {
      setErreur("Veuillez remplir tous les champs.");
      return;
    }

    setChargement(true);
    setErreur("");

    try {
      // Étape 1 : Connexion via Firebase Authentication
      const userFirebase = await connexion(email, motDePasse);

      // Étape 2 : Récupérer le profil depuis Firebase Database
      // pour connaître le rôle (user ou admin)
      const profil = await getProfilUtilisateur(userFirebase.uid);

      // Étape 3 : Rediriger selon le rôle
      if (profil?.role === "admin") {
        navigate("/admin/dashboard");
      } else {
        navigate("/dashboard");
      }
    } catch (err) {
      // Gérer les erreurs Firebase avec des messages en français
      setErreur(traduireErreurFirebase(err.code));
    } finally {
      setChargement(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        backgroundColor: "#f4f6f8",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        p: 2
      }}
    >
      <Box sx={{ width: "100%", maxWidth: 420 }}>
        {/* Titre de l'application */}
        <Box textAlign="center" mb={4}>
          <Typography variant="h4" fontWeight={700} color="#1a2035">
            FACTURO
          </Typography>
          <Typography variant="body2" color="text.secondary" mt={0.5}>
            Système de gestion des factures
          </Typography>
        </Box>

        {/* Carte de connexion */}
        <Card elevation={0} sx={{ border: "1px solid #e0e0e0", borderRadius: 2 }}>
          <CardContent sx={{ p: 4 }}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              Connexion
            </Typography>
            <Typography variant="body2" color="text.secondary" mb={3}>
              Entrez vos identifiants pour accéder à votre espace.
            </Typography>

            {/* Afficher l'erreur si présente */}
            {erreur && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {erreur}
              </Alert>
            )}

            {/* Formulaire de connexion */}
            <form onSubmit={handleConnexion}>
              <TextField
                label="Adresse email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                fullWidth
                size="small"
                sx={{ mb: 2 }}
                disabled={chargement}
                autoComplete="email"
              />

              <TextField
                label="Mot de passe"
                type="password"
                value={motDePasse}
                onChange={(e) => setMotDePasse(e.target.value)}
                fullWidth
                size="small"
                sx={{ mb: 3 }}
                disabled={chargement}
                autoComplete="current-password"
              />

              <Button
                type="submit"
                variant="contained"
                fullWidth
                size="large"
                disabled={chargement}
                sx={{ py: 1.5, fontWeight: 600 }}
              >
                {chargement ? (
                  <CircularProgress size={22} color="inherit" />
                ) : (
                  "Se connecter"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Pied de page */}
        <Typography
          variant="caption"
          color="text.disabled"
          display="block"
          textAlign="center"
          mt={3}
        >
          Facturo — Projet universitaire de gestion des factures
        </Typography>
      </Box>
    </Box>
  );
};

// ----------------------------------------------------------
// Fonction : traduireErreurFirebase
// Convertit les codes d'erreur Firebase en messages français.
// ----------------------------------------------------------
const traduireErreurFirebase = (code) => {
  switch (code) {
    case "auth/user-not-found":
      return "Aucun compte trouvé avec cet email.";
    case "auth/wrong-password":
      return "Mot de passe incorrect.";
    case "auth/invalid-email":
      return "Adresse email invalide.";
    case "auth/too-many-requests":
      return "Trop de tentatives. Réessayez plus tard.";
    case "auth/invalid-credential":
      return "Email ou mot de passe incorrect.";
    default:
      return "Une erreur est survenue. Vérifiez vos identifiants.";
  }
};

export default LoginPage;

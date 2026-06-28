// ============================================================
// App.js — Point d'entrée principal de l'application React
// Ce fichier :
//   1. Initialise le thème MUI (couleurs, typographie)
//   2. Enveloppe l'app avec les contextes globaux
//   3. Configure le routeur React Router DOM
// ============================================================

import React from "react";
import { BrowserRouter } from "react-router-dom";
import { ThemeProvider, createTheme, CssBaseline } from "@mui/material";
import { AuthProvider } from "./contexts/AuthContext";
import { NotificationProvider } from "./contexts/NotificationContext";
import AppRoutes from "./routes/AppRoutes";

// ----------------------------------------------------------
// Configuration du thème Material UI
// Palette sobre et professionnelle, inspirée des logiciels
// de gestion réels (Odoo, Sage, EBP).
// ----------------------------------------------------------
const theme = createTheme({
  palette: {
    primary: {
      main: "#1976d2"     // Bleu professionnel
    },
    secondary: {
      main: "#546e7a"     // Gris bleuté
    },
    background: {
      default: "#f4f6f8", // Fond gris très clair
      paper: "#ffffff"
    }
  },
  typography: {
    fontFamily: "'Inter', 'Roboto', 'Helvetica Neue', sans-serif",
    fontSize: 14
  },
  shape: {
    borderRadius: 8
  },
  components: {
    // Boutons avec majuscules désactivées pour un look plus sobre
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: "none",
          fontWeight: 500
        }
      }
    },
    // Suppression de l'ombre des AppBar
    MuiAppBar: {
      styleOverrides: {
        root: {
          boxShadow: "none"
        }
      }
    }
  }
});

// ----------------------------------------------------------
// Composant App — Structure de l'application
//
// Ordre des contextes (de l'extérieur vers l'intérieur) :
//   BrowserRouter → gestion des URLs
//   ThemeProvider → thème MUI disponible partout
//   AuthProvider  → utilisateur connecté disponible partout
//   NotificationProvider → snackbars disponibles partout
//   AppRoutes     → affichage selon l'URL
// ----------------------------------------------------------
function App() {
  return (
    <BrowserRouter>
      <ThemeProvider theme={theme}>
        {/* CssBaseline normalise les styles entre navigateurs */}
        <CssBaseline />

        {/* AuthProvider : fournit le contexte d'authentification */}
        <AuthProvider>
          {/* NotificationProvider : fournit les snackbars globaux */}
          <NotificationProvider>
            {/* AppRoutes : affiche la bonne page selon l'URL */}
            <AppRoutes />
          </NotificationProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;

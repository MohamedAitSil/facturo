// ============================================================
// Sidebar.jsx — Barre de navigation latérale
// Affiche les liens de navigation selon le rôle de l'utilisateur.
// - Utilisateur normal : Dashboard, Clients, Factures, Paiements
// - Admin : Dashboard admin, Articles, Catégories, Validation
// ============================================================

import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Box,
  Typography
} from "@mui/material";
import DashboardIcon from "@mui/icons-material/Dashboard";
import PeopleIcon from "@mui/icons-material/People";
import ReceiptIcon from "@mui/icons-material/Receipt";
import PaymentIcon from "@mui/icons-material/Payment";
import InventoryIcon from "@mui/icons-material/Inventory";
import CategoryIcon from "@mui/icons-material/Category";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

// Largeur fixe de la sidebar en pixels
const LARGEUR_SIDEBAR = 240;

// Définition des liens de navigation pour chaque rôle
const LIENS_USER = [
  { label: "Tableau de bord", icone: <DashboardIcon />, route: "/dashboard" },
  { label: "Clients", icone: <PeopleIcon />, route: "/clients" },
  { label: "Factures", icone: <ReceiptIcon />, route: "/factures" },
  { label: "Paiements", icone: <PaymentIcon />, route: "/paiements" }
];

const LIENS_ADMIN = [
  { label: "Tableau de bord", icone: <DashboardIcon />, route: "/admin/dashboard" },
  { label: "Articles", icone: <InventoryIcon />, route: "/admin/articles" },
  { label: "Catégories", icone: <CategoryIcon />, route: "/admin/categories" },
  { label: "Validation", icone: <CheckCircleIcon />, route: "/admin/validation" }
];

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { profil, estAdmin } = useAuth();

  // Choisir les liens selon le rôle
  const liens = estAdmin ? LIENS_ADMIN : LIENS_USER;

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: LARGEUR_SIDEBAR,
        flexShrink: 0,
        "& .MuiDrawer-paper": {
          width: LARGEUR_SIDEBAR,
          boxSizing: "border-box",
          backgroundColor: "#1a2035",
          color: "#ffffff",
          borderRight: "none"
        }
      }}
    >
      {/* Logo / Titre de l'application */}
      <Box sx={{ p: 3, pb: 2 }}>
        <Typography
          variant="h6"
          fontWeight="bold"
          color="white"
          letterSpacing={1}
        >
          FACTURO
        </Typography>
        <Typography variant="caption" sx={{ color: "rgba(255,255,255,0.5)" }}>
          {estAdmin ? "Administration" : "Gestion des factures"}
        </Typography>
      </Box>

      <Divider sx={{ borderColor: "rgba(255,255,255,0.1)", mb: 1 }} />

      {/* Liste des liens de navigation */}
      <List sx={{ px: 1 }}>
        {liens.map((lien) => {
          // Vérifier si ce lien correspond à la route actuelle
          const estActif = location.pathname === lien.route;

          return (
            <ListItem key={lien.route} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                onClick={() => navigate(lien.route)}
                sx={{
                  borderRadius: 2,
                  // Style du lien actif : fond bleu clair
                  backgroundColor: estActif
                    ? "rgba(25, 118, 210, 0.3)"
                    : "transparent",
                  "&:hover": {
                    backgroundColor: "rgba(255,255,255,0.08)"
                  }
                }}
              >
                <ListItemIcon
                  sx={{
                    color: estActif ? "#90caf9" : "rgba(255,255,255,0.6)",
                    minWidth: 36
                  }}
                >
                  {lien.icone}
                </ListItemIcon>
                <ListItemText
                  primary={lien.label}
                  primaryTypographyProps={{
                    fontSize: 14,
                    fontWeight: estActif ? 600 : 400,
                    color: estActif ? "#ffffff" : "rgba(255,255,255,0.7)"
                  }}
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      {/* Informations utilisateur en bas de la sidebar */}
      <Box sx={{ mt: "auto", p: 2, borderTop: "1px solid rgba(255,255,255,0.1)" }}>
        <Typography variant="caption" sx={{ color: "rgba(255,255,255,0.5)" }}>
          Connecté en tant que
        </Typography>
        <Typography variant="body2" sx={{ color: "white", fontWeight: 500 }}>
          {profil?.nom || "Utilisateur"}
        </Typography>
        <Typography variant="caption" sx={{ color: "rgba(255,255,255,0.4)" }}>
          {estAdmin ? "Administrateur" : "Comptable"}
        </Typography>
      </Box>
    </Drawer>
  );
};

export default Sidebar;

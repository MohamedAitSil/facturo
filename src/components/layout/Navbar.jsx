// ============================================================
// Navbar.jsx — Barre de navigation supérieure
// Affiche le titre de la page courante et le bouton
// de déconnexion. Simple et sobre.
// ============================================================

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { deconnexion } from "../../services/authService";
import { useNotification } from "../../contexts/NotificationContext";
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Menu,
  MenuItem,
  Avatar,
  Box,
  Divider
} from "@mui/material";
import LogoutIcon from "@mui/icons-material/Logout";

const Navbar = ({ titre = "Tableau de bord" }) => {
  const navigate = useNavigate();
  const { profil, utilisateur } = useAuth();
  const { notifier } = useNotification();

  // État du menu déroulant utilisateur
  const [ancreMenu, setAncreMenu] = useState(null);

  const ouvrirMenu = (e) => setAncreMenu(e.currentTarget);
  const fermerMenu = () => setAncreMenu(null);

  // Gérer la déconnexion
  const handleDeconnexion = async () => {
    fermerMenu();
    try {
      await deconnexion();
      navigate("/login");
    } catch (err) {
      notifier("Erreur lors de la déconnexion", "error");
    }
  };

  // Obtenir les initiales de l'utilisateur pour l'avatar
  const initiales = profil?.nom
    ? profil.nom.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "U";

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        // Décaler la navbar pour ne pas couvrir la sidebar (240px)
        width: "calc(100% - 240px)",
        ml: "240px",
        backgroundColor: "#ffffff",
        borderBottom: "1px solid #e0e0e0",
        color: "#333333"
      }}
    >
      <Toolbar>
        {/* Titre de la page courante */}
        <Typography variant="h6" fontWeight={600} sx={{ flexGrow: 1, color: "#1a2035" }}>
          {titre}
        </Typography>

        {/* Avatar + menu utilisateur */}
        <Box display="flex" alignItems="center" gap={1}>
          <Typography variant="body2" color="text.secondary">
            {profil?.nom}
          </Typography>

          <IconButton onClick={ouvrirMenu} size="small">
            <Avatar
              sx={{
                width: 34,
                height: 34,
                bgcolor: "#1976d2",
                fontSize: 13,
                fontWeight: 600
              }}
            >
              {initiales}
            </Avatar>
          </IconButton>
        </Box>

        {/* Menu déroulant */}
        <Menu
          anchorEl={ancreMenu}
          open={Boolean(ancreMenu)}
          onClose={fermerMenu}
          transformOrigin={{ horizontal: "right", vertical: "top" }}
          anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
        >
          <MenuItem disabled>
            <Typography variant="body2" color="text.secondary">
              {utilisateur?.email}
            </Typography>
          </MenuItem>
          <Divider />
          <MenuItem onClick={handleDeconnexion}>
            <LogoutIcon sx={{ mr: 1, fontSize: 18 }} />
            Se déconnecter
          </MenuItem>
        </Menu>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;

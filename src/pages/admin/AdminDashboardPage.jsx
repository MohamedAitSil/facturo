// ============================================================
// AdminDashboardPage.jsx — Tableau de bord administrateur
// Affiche les KPIs globaux de toutes les factures
// et un graphique mensuel des montants.
// Données calculées depuis Firebase en temps réel.
// ============================================================

import React, { useState, useEffect } from "react";
import { getFactures } from "../../services/firebaseService";
import Layout from "../../components/layout/Layout";
import KpiCard from "../../components/dashboard/KpiCard";
import GraphiqueMensuel from "../../components/dashboard/GraphiqueMensuel";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import { Grid, Box, Typography } from "@mui/material";
import ReceiptIcon from "@mui/icons-material/Receipt";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import HourglassEmptyIcon from "@mui/icons-material/HourglassEmpty";
import CancelIcon from "@mui/icons-material/Cancel";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import PeopleIcon from "@mui/icons-material/People";
import { formaterMontant } from "../../utils/formatters";

const AdminDashboardPage = () => {
  const [factures, setFactures] = useState([]);
  const [chargement, setChargement] = useState(true);

  // Charger toutes les factures au montage
  useEffect(() => {
    const charger = async () => {
      try {
        const donnees = await getFactures();
        setFactures(donnees);
      } catch (err) {
        console.error("Erreur chargement factures :", err);
      } finally {
        setChargement(false);
      }
    };
    charger();
  }, []);

  if (chargement) return <Layout titre="Dashboard Admin"><LoadingSpinner /></Layout>;

  // Calculs des KPIs — tous calculés à partir des vraies données
  const totalFactures = factures.length;
  const facturesPayees = factures.filter((f) => f.statut === "payee");
  const facturesEnAttente = factures.filter((f) => f.statut === "en_attente");
  const facturesRejetees = factures.filter((f) => f.statut === "rejetee");

  // Montant total encaissé (factures payées uniquement)
  const montantEncaisse = facturesPayees.reduce(
    (s, f) => s + (f.totalTTC || 0), 0
  );

  // Montant moyen par facture (sur toutes les factures)
  const montantMoyen = totalFactures > 0
    ? factures.reduce((s, f) => s + (f.totalTTC || 0), 0) / totalFactures
    : 0;

  // Nombre de clients uniques
  const clientsUniques = new Set(factures.map((f) => f.clientId)).size;

  return (
    <Layout titre="Tableau de bord — Administration">
      {/* Titre de section */}
      <Box mb={3}>
        <Typography variant="body2" color="text.secondary">
          Vue globale de toutes les factures du système
        </Typography>
      </Box>

      {/* Grille de KPIs */}
      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} sm={6} md={4}>
          <KpiCard
            titre="Total factures"
            valeur={totalFactures}
            icone={<ReceiptIcon />}
            couleur="#1976d2"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <KpiCard
            titre="Montant encaissé"
            valeur={formaterMontant(montantEncaisse)}
            icone={<CheckCircleIcon />}
            couleur="#2e7d32"
            sousTitre={`${facturesPayees.length} facture(s) payée(s)`}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <KpiCard
            titre="En attente de validation"
            valeur={facturesEnAttente.length}
            icone={<HourglassEmptyIcon />}
            couleur="#f57c00"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <KpiCard
            titre="Factures rejetées"
            valeur={facturesRejetees.length}
            icone={<CancelIcon />}
            couleur="#c62828"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <KpiCard
            titre="Montant moyen / facture"
            valeur={formaterMontant(montantMoyen)}
            icone={<TrendingUpIcon />}
            couleur="#7b1fa2"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <KpiCard
            titre="Clients facturés"
            valeur={clientsUniques}
            icone={<PeopleIcon />}
            couleur="#0288d1"
          />
        </Grid>
      </Grid>

      {/* Graphique mensuel — données réelles */}
      <GraphiqueMensuel factures={factures} />
    </Layout>
  );
};

export default AdminDashboardPage;

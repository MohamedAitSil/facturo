// ============================================================
// DashboardPage.jsx — Tableau de bord utilisateur (comptable)
// Affiche un résumé personnel des factures de l'utilisateur.
// Données chargées depuis Firebase Realtime Database.
// ============================================================

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { getFactures } from "../../services/firebaseService";
import Layout from "../../components/layout/Layout";
import KpiCard from "../../components/dashboard/KpiCard";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import BadgeStatut from "../../components/factures/BadgeStatut";
import {
  Grid,
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow
} from "@mui/material";
import ReceiptIcon from "@mui/icons-material/Receipt";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import HourglassEmptyIcon from "@mui/icons-material/HourglassEmpty";
import CancelIcon from "@mui/icons-material/Cancel";
import AddIcon from "@mui/icons-material/Add";
import { formaterMontant, formaterDate } from "../../utils/formatters";

const DashboardPage = () => {
  const navigate = useNavigate();
  const { utilisateur } = useAuth();

  // État : liste des factures chargées depuis Firebase
  const [factures, setFactures] = useState([]);
  const [chargement, setChargement] = useState(true);

  // useEffect : charger les factures au montage du composant
  useEffect(() => {
    const chargerDonnees = async () => {
      try {
        const toutes = await getFactures();
        // Filtrer pour n'afficher que les factures créées par cet utilisateur
        const mesFactures = toutes.filter(
          (f) => f.creePar === utilisateur?.uid
        );
        setFactures(mesFactures);
      } catch (err) {
        console.error("Erreur chargement factures :", err);
      } finally {
        setChargement(false);
      }
    };

    chargerDonnees();
  }, [utilisateur]);

  if (chargement) return <Layout titre="Tableau de bord"><LoadingSpinner /></Layout>;

  // Calculs des KPIs à partir des vraies données
  const totalFactures = factures.length;
  const facturesPayees = factures.filter((f) => f.statut === "payee");
  const facturesEnAttente = factures.filter((f) => f.statut === "en_attente");
  const facturesRejetees = factures.filter((f) => f.statut === "rejetee");
  const montantEncaisse = facturesPayees.reduce((s, f) => s + (f.totalTTC || 0), 0);

  // 5 dernières factures pour le tableau récapitulatif
  const dernieresFactures = [...factures]
    .sort((a, b) => new Date(b.dateCreation) - new Date(a.dateCreation))
    .slice(0, 5);

  return (
    <Layout titre="Tableau de bord">
      {/* Bouton d'action rapide */}
      <Box display="flex" justifyContent="flex-end" mb={3}>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate("/factures/nouvelle")}
        >
          Nouvelle facture
        </Button>
      </Box>

      {/* Grille des KPIs */}
      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} sm={6} md={3}>
          <KpiCard
            titre="Total factures"
            valeur={totalFactures}
            icone={<ReceiptIcon />}
            couleur="#1976d2"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KpiCard
            titre="Montant encaissé"
            valeur={formaterMontant(montantEncaisse)}
            icone={<CheckCircleIcon />}
            couleur="#2e7d32"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KpiCard
            titre="En attente"
            valeur={facturesEnAttente.length}
            icone={<HourglassEmptyIcon />}
            couleur="#f57c00"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KpiCard
            titre="Rejetées"
            valeur={facturesRejetees.length}
            icone={<CancelIcon />}
            couleur="#c62828"
          />
        </Grid>
      </Grid>

      {/* Tableau des dernières factures */}
      <Card elevation={0} sx={{ border: "1px solid #e0e0e0", borderRadius: 2 }}>
        <CardContent>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
            <Typography variant="subtitle1" fontWeight={600}>
              Dernières factures
            </Typography>
            <Button size="small" onClick={() => navigate("/factures")}>
              Voir tout
            </Button>
          </Box>

          {dernieresFactures.length === 0 ? (
            <Typography color="text.secondary" textAlign="center" py={4}>
              Aucune facture créée pour le moment.
            </Typography>
          ) : (
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Numéro</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell>Total TTC</TableCell>
                  <TableCell>Statut</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {dernieresFactures.map((facture) => (
                  <TableRow
                    key={facture.id}
                    hover
                    sx={{ cursor: "pointer" }}
                    onClick={() => navigate(`/factures/${facture.id}`)}
                  >
                    <TableCell>{facture.numero}</TableCell>
                    <TableCell>{formaterDate(facture.dateCreation)}</TableCell>
                    <TableCell>{formaterMontant(facture.totalTTC)}</TableCell>
                    <TableCell>
                      <BadgeStatut statut={facture.statut} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </Layout>
  );
};

export default DashboardPage;

// ============================================================
// FacturesPage.jsx — Historique des factures
// Liste toutes les factures avec filtres par statut.
// Données chargées depuis Firebase Realtime Database.
// ============================================================

import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { getFactures } from "../../services/firebaseService";
import Layout from "../../components/layout/Layout";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import BadgeStatut from "../../components/factures/BadgeStatut";
import {
  Box,
  Button,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tabs,
  Tab,
  Typography,
  IconButton,
  Tooltip
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { formaterMontant, formaterDate } from "../../utils/formatters";

const FacturesPage = () => {
  const navigate = useNavigate();
  const { utilisateur } = useAuth();
  const [searchParams] = useSearchParams();

  const [factures, setFactures] = useState([]);
  const [chargement, setChargement] = useState(true);

  // Onglet actif : "toutes", "en_attente", "payee", "rejetee"
  const [onglet, setOnglet] = useState("toutes");

  useEffect(() => {
    const charger = async () => {
      try {
        const toutes = await getFactures();
        // Filtrer par utilisateur
        let mesFactures = toutes.filter((f) => f.creePar === utilisateur?.uid);

        // Filtrer par client si paramètre dans l'URL
        const clientId = searchParams.get("clientId");
        if (clientId) {
          mesFactures = mesFactures.filter((f) => f.clientId === clientId);
        }

        // Trier par date décroissante
        mesFactures.sort(
          (a, b) => new Date(b.dateCreation) - new Date(a.dateCreation)
        );

        setFactures(mesFactures);
      } catch (err) {
        console.error("Erreur chargement factures :", err);
      } finally {
        setChargement(false);
      }
    };
    charger();
  }, [utilisateur, searchParams]);

  // Filtrer selon l'onglet actif
  const facturesFiltrees =
    onglet === "toutes"
      ? factures
      : factures.filter((f) => f.statut === onglet);

  if (chargement) return <Layout titre="Factures"><LoadingSpinner /></Layout>;

  return (
    <Layout titre="Factures">
      <Box display="flex" justifyContent="flex-end" mb={3}>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate("/factures/nouvelle")}
        >
          Nouvelle facture
        </Button>
      </Box>

      <Card elevation={0} sx={{ border: "1px solid #e0e0e0", borderRadius: 2 }}>
        {/* Onglets de filtrage par statut */}
        <Tabs
          value={onglet}
          onChange={(_, val) => setOnglet(val)}
          sx={{ borderBottom: "1px solid #e0e0e0", px: 2 }}
        >
          <Tab label={`Toutes (${factures.length})`} value="toutes" />
          <Tab
            label={`En attente (${factures.filter((f) => f.statut === "en_attente").length})`}
            value="en_attente"
          />
          <Tab
            label={`Payées (${factures.filter((f) => f.statut === "payee").length})`}
            value="payee"
          />
          <Tab
            label={`Rejetées (${factures.filter((f) => f.statut === "rejetee").length})`}
            value="rejetee"
          />
        </Tabs>

        <CardContent sx={{ p: 0 }}>
          {facturesFiltrees.length === 0 ? (
            <Box textAlign="center" py={6}>
              <Typography color="text.secondary">
                Aucune facture dans cette catégorie.
              </Typography>
            </Box>
          ) : (
            <Table>
              <TableHead sx={{ backgroundColor: "#f9fafb" }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600 }}>Numéro</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Date</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Client</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Méthode</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Total TTC</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Statut</TableCell>
                  <TableCell sx={{ fontWeight: 600 }} align="center">Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {facturesFiltrees.map((facture) => (
                  <TableRow key={facture.id} hover>
                    <TableCell sx={{ fontFamily: "monospace" }}>
                      {facture.numero}
                    </TableCell>
                    <TableCell>{formaterDate(facture.dateCreation)}</TableCell>
                    <TableCell>{facture.nomClient || "—"}</TableCell>
                    <TableCell>
                      <Typography variant="caption" color="text.secondary">
                        {facture.methodeCalcul}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>
                      {formaterMontant(facture.totalTTC)}
                    </TableCell>
                    <TableCell>
                      <BadgeStatut statut={facture.statut} />
                    </TableCell>
                    <TableCell align="center">
                      <Tooltip title="Voir le détail">
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={() => navigate(`/factures/${facture.id}`)}
                        >
                          <VisibilityIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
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

export default FacturesPage;

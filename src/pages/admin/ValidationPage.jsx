// ============================================================
// ValidationPage.jsx — Validation des factures (Admin)
// Affiche toutes les factures "en_attente" et permet à l'admin
// de les valider (statut → "payee") ou de les rejeter (→ "rejetee").
// ============================================================

import React, { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { getFactures, changerStatutFacture } from "../../services/firebaseService";
import { useNotification } from "../../contexts/NotificationContext";
import Layout from "../../components/layout/Layout";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import BadgeStatut from "../../components/factures/BadgeStatut";
import {
  Box, Card, CardContent, Table, TableBody, TableCell,
  TableHead, TableRow, Button, Typography, Tabs, Tab
} from "@mui/material";
import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";
import { formaterMontant, formaterDate } from "../../utils/formatters";

const ValidationPage = () => {
  const { utilisateur } = useAuth();
  const { notifier } = useNotification();

  const [factures, setFactures] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [onglet, setOnglet] = useState("en_attente");

  useEffect(() => {
    chargerFactures();
  }, []);

  const chargerFactures = async () => {
    try {
      const toutes = await getFactures();
      toutes.sort((a, b) => new Date(b.dateCreation) - new Date(a.dateCreation));
      setFactures(toutes);
    } catch (err) {
      notifier("Erreur lors du chargement", "error");
    } finally {
      setChargement(false);
    }
  };

  // Changer le statut d'une facture (valider ou rejeter)
  const handleChangerStatut = async (factureId, nouveauStatut) => {
    try {
      await changerStatutFacture(factureId, nouveauStatut, utilisateur?.uid);
      const msg =
        nouveauStatut === "payee" ? "Facture validée comme payée" : "Facture rejetée";
      notifier(msg, nouveauStatut === "payee" ? "success" : "warning");
      chargerFactures(); // Recharger après modification
    } catch (err) {
      notifier("Erreur lors de la mise à jour", "error");
    }
  };

  const facturesFiltrees =
    onglet === "toutes" ? factures : factures.filter((f) => f.statut === onglet);

  if (chargement) return <Layout titre="Validation"><LoadingSpinner /></Layout>;

  return (
    <Layout titre="Validation des factures">
      <Card elevation={0} sx={{ border: "1px solid #e0e0e0", borderRadius: 2 }}>
        <Tabs
          value={onglet}
          onChange={(_, val) => setOnglet(val)}
          sx={{ borderBottom: "1px solid #e0e0e0", px: 2 }}
        >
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
          <Tab label={`Toutes (${factures.length})`} value="toutes" />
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
                  <TableCell sx={{ fontWeight: 600 }}>Montant TTC</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Statut actuel</TableCell>
                  {onglet === "en_attente" && (
                    <TableCell sx={{ fontWeight: 600 }} align="center">Actions</TableCell>
                  )}
                </TableRow>
              </TableHead>
              <TableBody>
                {facturesFiltrees.map((facture) => (
                  <TableRow key={facture.id} hover>
                    <TableCell sx={{ fontFamily: "monospace" }}>{facture.numero}</TableCell>
                    <TableCell>{formaterDate(facture.dateCreation)}</TableCell>
                    <TableCell>{facture.nomClient || "—"}</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>
                      {formaterMontant(facture.totalTTC)}
                    </TableCell>
                    <TableCell>
                      <BadgeStatut statut={facture.statut} />
                    </TableCell>
                    {onglet === "en_attente" && (
                      <TableCell align="center">
                        <Box display="flex" gap={1} justifyContent="center">
                          <Button
                            size="small"
                            variant="contained"
                            color="success"
                            startIcon={<CheckIcon />}
                            onClick={() => handleChangerStatut(facture.id, "payee")}
                          >
                            Valider
                          </Button>
                          <Button
                            size="small"
                            variant="outlined"
                            color="error"
                            startIcon={<CloseIcon />}
                            onClick={() => handleChangerStatut(facture.id, "rejetee")}
                          >
                            Rejeter
                          </Button>
                        </Box>
                      </TableCell>
                    )}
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

export default ValidationPage;

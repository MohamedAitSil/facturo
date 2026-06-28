// ============================================================
// FactureDetailPage.jsx — Détail d'une facture
// Affiche toutes les informations d'une facture spécifique
// et permet de télécharger le PDF avec jsPDF.
// ============================================================

import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getFactureParId, getClientParId } from "../../services/firebaseService";
import { getParametres } from "../../services/jsonService";
import { genererPDFFacture } from "../../utils/generatePDF";
import { useNotification } from "../../contexts/NotificationContext";
import Layout from "../../components/layout/Layout";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import BadgeStatut from "../../components/factures/BadgeStatut";
import {
  Box, Card, CardContent, Grid, Typography, Button,
  Table, TableBody, TableCell, TableHead, TableRow, Divider, Alert
} from "@mui/material";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { formaterMontant, formaterDate, getLabelMethode, getLabelVirement } from "../../utils/formatters";

const FactureDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { notifier } = useNotification();

  const [facture, setFacture] = useState(null);
  const [client, setClient] = useState(null);
  const [parametres, setParametres] = useState({});
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    const charger = async () => {
      try {
        const f = await getFactureParId(id);
        if (!f) {
          notifier("Facture introuvable", "error");
          navigate("/factures");
          return;
        }
        setFacture(f);

        const [c, p] = await Promise.all([
          getClientParId(f.clientId),
          getParametres()
        ]);
        setClient(c);
        setParametres(p);
      } catch (err) {
        notifier("Erreur lors du chargement", "error");
      } finally {
        setChargement(false);
      }
    };
    charger();
  }, [id]);

  // Générer et télécharger le PDF
  const handleGenererPDF = () => {
    if (!facture || !client || !parametres) return;
    try {
      genererPDFFacture(facture, client, parametres);
      notifier("PDF généré avec succès", "success");
    } catch (err) {
      notifier("Erreur lors de la génération du PDF", "error");
    }
  };

  if (chargement) return <Layout titre="Facture"><LoadingSpinner /></Layout>;
  if (!facture) return null;

  return (
    <Layout titre={`Facture ${facture.numero}`}>
      {/* Barre d'actions */}
      <Box display="flex" justifyContent="space-between" mb={3}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate("/factures")}
          color="inherit"
        >
          Retour
        </Button>
        <Button
          variant="contained"
          startIcon={<PictureAsPdfIcon />}
          onClick={handleGenererPDF}
          color="error"
        >
          Télécharger PDF
        </Button>
      </Box>

      <Grid container spacing={3}>
        {/* Informations générales */}
        <Grid item xs={12} md={6}>
          <Card elevation={0} sx={{ border: "1px solid #e0e0e0", borderRadius: 2 }}>
            <CardContent>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Informations de la facture
              </Typography>
              <Box display="flex" justifyContent="space-between" py={0.5}>
                <Typography color="text.secondary">Numéro</Typography>
                <Typography fontWeight={600} fontFamily="monospace">{facture.numero}</Typography>
              </Box>
              <Box display="flex" justifyContent="space-between" py={0.5}>
                <Typography color="text.secondary">Date de création</Typography>
                <Typography>{formaterDate(facture.dateCreation)}</Typography>
              </Box>
              <Box display="flex" justifyContent="space-between" py={0.5}>
                <Typography color="text.secondary">Date de dépôt</Typography>
                <Typography>{formaterDate(facture.dateDepot)}</Typography>
              </Box>
              <Box display="flex" justifyContent="space-between" py={0.5}>
                <Typography color="text.secondary">Date d'échéance</Typography>
                <Typography>{formaterDate(facture.dateEcheance)}</Typography>
              </Box>
              {facture.dateEncaissement && (
                <Box display="flex" justifyContent="space-between" py={0.5}>
                  <Typography color="text.secondary">Date d'encaissement</Typography>
                  <Typography>{formaterDate(facture.dateEncaissement)}</Typography>
                </Box>
              )}
              <Box display="flex" justifyContent="space-between" py={0.5}>
                <Typography color="text.secondary">Méthode de calcul</Typography>
                <Typography>{getLabelMethode(facture.methodeCalcul)}</Typography>
              </Box>
              <Box display="flex" justifyContent="space-between" py={0.5}>
                <Typography color="text.secondary">Type de virement</Typography>
                <Typography>{getLabelVirement(facture.typeVirement)}</Typography>
              </Box>
              <Box display="flex" justifyContent="space-between" py={0.5} alignItems="center">
                <Typography color="text.secondary">Statut</Typography>
                <BadgeStatut statut={facture.statut} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Informations client */}
        <Grid item xs={12} md={6}>
          <Card elevation={0} sx={{ border: "1px solid #e0e0e0", borderRadius: 2 }}>
            <CardContent>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Client
              </Typography>
              {client ? (
                <>
                  <Typography variant="subtitle1" fontWeight={600}>{client.nom}</Typography>
                  <Typography color="text.secondary" variant="body2">{client.adresse}</Typography>
                  <Typography color="text.secondary" variant="body2">{client.email}</Typography>
                  <Typography color="text.secondary" variant="body2">{client.telephone}</Typography>
                  {client.ice && (
                    <Typography color="text.secondary" variant="body2">ICE : {client.ice}</Typography>
                  )}
                </>
              ) : (
                <Typography color="text.secondary">Client introuvable</Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Tableau des articles */}
        <Grid item xs={12}>
          <Card elevation={0} sx={{ border: "1px solid #e0e0e0", borderRadius: 2 }}>
            <CardContent>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Articles
              </Typography>
              <Table size="small">
                <TableHead sx={{ backgroundColor: "#f9fafb" }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600 }}>Désignation</TableCell>
                    <TableCell sx={{ fontWeight: 600 }} align="center">Qté</TableCell>
                    <TableCell sx={{ fontWeight: 600 }} align="right">Prix unitaire</TableCell>
                    {facture.methodeCalcul === "methode2" && (
                      <TableCell sx={{ fontWeight: 600 }} align="right">Remise</TableCell>
                    )}
                    <TableCell sx={{ fontWeight: 600 }} align="right">Total</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {(facture.lignes || []).map((ligne, i) => {
                    const sousTotal = ligne.quantite * ligne.prixUnitaire;
                    const remise = facture.methodeCalcul === "methode2"
                      ? sousTotal * ((ligne.remiseLigne || 0) / 100)
                      : 0;
                    return (
                      <TableRow key={i}>
                        <TableCell>{ligne.designation}</TableCell>
                        <TableCell align="center">{ligne.quantite}</TableCell>
                        <TableCell align="right">{formaterMontant(ligne.prixUnitaire)}</TableCell>
                        {facture.methodeCalcul === "methode2" && (
                          <TableCell align="right" sx={{ color: "error.main" }}>
                            {ligne.remiseLigne || 0}%
                          </TableCell>
                        )}
                        <TableCell align="right" sx={{ fontWeight: 600 }}>
                          {formaterMontant(sousTotal - remise)}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>

              {/* Totaux */}
              <Box display="flex" justifyContent="flex-end" mt={2}>
                <Box width={280}>
                  <Box display="flex" justifyContent="space-between" py={0.5}>
                    <Typography color="text.secondary">Total HT</Typography>
                    <Typography>{formaterMontant(facture.totalHT)}</Typography>
                  </Box>
                  {facture.remise > 0 && (
                    <Box display="flex" justifyContent="space-between" py={0.5}>
                      <Typography color="error">Remise ({facture.remiseGlobale}%)</Typography>
                      <Typography color="error">- {formaterMontant(facture.remise)}</Typography>
                    </Box>
                  )}
                  <Box display="flex" justifyContent="space-between" py={0.5}>
                    <Typography color="text.secondary">TVA ({facture.tauxTVA || 20}%)</Typography>
                    <Typography>{formaterMontant(facture.tva)}</Typography>
                  </Box>
                  <Divider sx={{ my: 1 }} />
                  <Box display="flex" justifyContent="space-between" py={0.5}>
                    <Typography variant="subtitle1" fontWeight={700}>Total TTC</Typography>
                    <Typography variant="subtitle1" fontWeight={700} color="primary">
                      {formaterMontant(facture.totalTTC)}
                    </Typography>
                  </Box>
                </Box>
              </Box>

              {facture.notes && (
                <Alert severity="info" variant="outlined" sx={{ mt: 2 }}>
                  <strong>Notes :</strong> {facture.notes}
                </Alert>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Layout>
  );
};

export default FactureDetailPage;

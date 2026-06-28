// ============================================================
// PaiementsPage.jsx — Suivi des paiements
// Affiche toutes les factures avec leurs informations
// de paiement : date de dépôt, date d'encaissement,
// type de virement, statut.
// ============================================================

import React, { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { getFactures } from "../../services/firebaseService";
import Layout from "../../components/layout/Layout";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import BadgeStatut from "../../components/factures/BadgeStatut";
import {
  Card, CardContent, Table, TableBody, TableCell,
  TableHead, TableRow, Typography, Box
} from "@mui/material";
import { formaterMontant, formaterDate, getLabelVirement } from "../../utils/formatters";

const PaiementsPage = () => {
  const { utilisateur } = useAuth();
  const [factures, setFactures] = useState([]);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    const charger = async () => {
      try {
        const toutes = await getFactures();
        const mesFactures = toutes
          .filter((f) => f.creePar === utilisateur?.uid)
          .sort((a, b) => new Date(b.dateCreation) - new Date(a.dateCreation));
        setFactures(mesFactures);
      } catch (err) {
        console.error("Erreur chargement paiements :", err);
      } finally {
        setChargement(false);
      }
    };
    charger();
  }, [utilisateur]);

  // Calculer les totaux de suivi
  const totalEncaisse = factures
    .filter((f) => f.statut === "payee")
    .reduce((s, f) => s + (f.totalTTC || 0), 0);

  const totalEnAttente = factures
    .filter((f) => f.statut === "en_attente")
    .reduce((s, f) => s + (f.totalTTC || 0), 0);

  if (chargement) return <Layout titre="Suivi des paiements"><LoadingSpinner /></Layout>;

  return (
    <Layout titre="Suivi des paiements">
      {/* Résumé des montants */}
      <Box display="flex" gap={3} mb={3}>
        <Box
          sx={{
            p: 2,
            borderRadius: 2,
            backgroundColor: "#e8f5e9",
            border: "1px solid #c8e6c9",
            flex: 1
          }}
        >
          <Typography variant="body2" color="text.secondary">Montant encaissé</Typography>
          <Typography variant="h6" fontWeight={700} color="success.main">
            {formaterMontant(totalEncaisse)}
          </Typography>
        </Box>
        <Box
          sx={{
            p: 2,
            borderRadius: 2,
            backgroundColor: "#fff8e1",
            border: "1px solid #ffe082",
            flex: 1
          }}
        >
          <Typography variant="body2" color="text.secondary">Montant en attente</Typography>
          <Typography variant="h6" fontWeight={700} color="warning.main">
            {formaterMontant(totalEnAttente)}
          </Typography>
        </Box>
      </Box>

      {/* Tableau de suivi */}
      <Card elevation={0} sx={{ border: "1px solid #e0e0e0", borderRadius: 2 }}>
        <CardContent sx={{ p: 0 }}>
          <Table>
            <TableHead sx={{ backgroundColor: "#f9fafb" }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 600 }}>Numéro</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Client</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Date dépôt</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Date encaissement</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Type virement</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Montant TTC</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Statut</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {factures.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 4, color: "text.secondary" }}>
                    Aucune facture à afficher.
                  </TableCell>
                </TableRow>
              ) : (
                factures.map((f) => (
                  <TableRow key={f.id} hover>
                    <TableCell sx={{ fontFamily: "monospace" }}>{f.numero}</TableCell>
                    <TableCell>{f.nomClient || "—"}</TableCell>
                    <TableCell>{formaterDate(f.dateDepot)}</TableCell>
                    <TableCell>
                      {f.dateEncaissement ? formaterDate(f.dateEncaissement) : "—"}
                    </TableCell>
                    <TableCell>{getLabelVirement(f.typeVirement)}</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>
                      {formaterMontant(f.totalTTC)}
                    </TableCell>
                    <TableCell>
                      <BadgeStatut statut={f.statut} />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </Layout>
  );
};

export default PaiementsPage;

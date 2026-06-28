// ============================================================
// ClientsPage.jsx — Liste des clients
// Affiche tous les clients de l'utilisateur avec possibilité
// de recherche, modification et suppression.
// Données stockées dans Firebase Realtime Database.
// ============================================================

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  getClients,
  supprimerClient
} from "../../services/firebaseService";
import { useNotification } from "../../contexts/NotificationContext";
import Layout from "../../components/layout/Layout";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import ConfirmDialog from "../../components/common/ConfirmDialog";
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
  TextField,
  IconButton,
  Typography,
  InputAdornment,
  Tooltip
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import SearchIcon from "@mui/icons-material/Search";
import ReceiptIcon from "@mui/icons-material/Receipt";

const ClientsPage = () => {
  const navigate = useNavigate();
  const { notifier } = useNotification();

  // État : liste des clients
  const [clients, setClients] = useState([]);
  const [chargement, setChargement] = useState(true);

  // État : texte de recherche
  const [recherche, setRecherche] = useState("");

  // État : dialogue de confirmation de suppression
  const [dialogOuvert, setDialogOuvert] = useState(false);
  const [clientASupprimer, setClientASupprimer] = useState(null);

  // Charger les clients depuis Firebase au montage
  useEffect(() => {
    chargerClients();
  }, []);

  const chargerClients = async () => {
    try {
      const donnees = await getClients();
      setClients(donnees);
    } catch (err) {
      notifier("Erreur lors du chargement des clients", "error");
    } finally {
      setChargement(false);
    }
  };

  // Filtrer les clients selon la recherche
  const clientsFiltres = clients.filter((c) => {
    const terme = recherche.toLowerCase();
    return (
      c.nom?.toLowerCase().includes(terme) ||
      c.email?.toLowerCase().includes(terme) ||
      c.telephone?.includes(terme)
    );
  });

  // Ouvrir la dialog de confirmation avant suppression
  const demanderSuppression = (client) => {
    setClientASupprimer(client);
    setDialogOuvert(true);
  };

  // Confirmer et exécuter la suppression
  const confirmerSuppression = async () => {
    try {
      await supprimerClient(clientASupprimer.id);
      notifier("Client supprimé avec succès", "success");
      chargerClients(); // Recharger la liste
    } catch (err) {
      notifier("Erreur lors de la suppression", "error");
    } finally {
      setDialogOuvert(false);
      setClientASupprimer(null);
    }
  };

  if (chargement) return <Layout titre="Clients"><LoadingSpinner /></Layout>;

  return (
    <Layout titre="Clients">
      {/* Barre d'actions : recherche et bouton Ajouter */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <TextField
          placeholder="Rechercher un client..."
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
          size="small"
          sx={{ width: 300 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" color="action" />
              </InputAdornment>
            )
          }}
        />
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate("/clients/nouveau")}
        >
          Nouveau client
        </Button>
      </Box>

      {/* Tableau des clients */}
      <Card elevation={0} sx={{ border: "1px solid #e0e0e0", borderRadius: 2 }}>
        <CardContent sx={{ p: 0 }}>
          {clientsFiltres.length === 0 ? (
            <Box textAlign="center" py={6}>
              <Typography color="text.secondary">
                {recherche ? "Aucun résultat pour cette recherche." : "Aucun client enregistré."}
              </Typography>
            </Box>
          ) : (
            <Table>
              <TableHead sx={{ backgroundColor: "#f9fafb" }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600 }}>Nom</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Email</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Téléphone</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>ICE</TableCell>
                  <TableCell sx={{ fontWeight: 600 }} align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {clientsFiltres.map((client) => (
                  <TableRow key={client.id} hover>
                    <TableCell>{client.nom}</TableCell>
                    <TableCell>{client.email}</TableCell>
                    <TableCell>{client.telephone}</TableCell>
                    <TableCell>{client.ice || "—"}</TableCell>
                    <TableCell align="center">
                      <Tooltip title="Voir les factures">
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={() => navigate(`/factures?clientId=${client.id}`)}
                        >
                          <ReceiptIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Modifier">
                        <IconButton
                          size="small"
                          color="info"
                          onClick={() => navigate(`/clients/${client.id}/modifier`)}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Supprimer">
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => demanderSuppression(client)}
                        >
                          <DeleteIcon fontSize="small" />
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

      {/* Dialog de confirmation de suppression */}
      <ConfirmDialog
        ouvert={dialogOuvert}
        titre="Supprimer ce client ?"
        message={`Voulez-vous vraiment supprimer "${clientASupprimer?.nom}" ? Cette action est irréversible.`}
        onConfirmer={confirmerSuppression}
        onAnnuler={() => setDialogOuvert(false)}
      />
    </Layout>
  );
};

export default ClientsPage;

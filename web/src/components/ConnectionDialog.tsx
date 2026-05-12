import { useEffect, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
  Typography,
} from "@mui/material";
import { DeleteOutline } from "@mui/icons-material";
import toast from "react-hot-toast";
import { useAuth } from "../contexts/AuthContext";
import { createConnection, updateConnection, deleteConnection } from "../services/connectionService";
import { Connection } from "../types";

interface Props {
  open: boolean;
  connection: Connection | null;
  onClose: () => void;
}

const ConnectionDialog = ({ open, connection, onClose }: Props) => {
  const { user } = useAuth();
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setName(connection?.name ?? "");
  }, [connection, open]);

  const handleSave = async () => {
    if (!name.trim() || !user) return;
    setLoading(true);
    try {
      if (connection) {
        await updateConnection(connection.id, name);
        toast.success("Conexão atualizada!");
      } else {
        await createConnection(user.uid, name);
        toast.success("Conexão criada!");
      }
      onClose();
    } catch {
      toast.error("Erro ao salvar conexão.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!connection) return;
    setLoading(true);
    try {
      await deleteConnection(connection.id);
      toast.success("Conexão excluída.");
      onClose();
    } catch {
      toast.error("Erro ao excluir conexão.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ pb: 1 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
          {connection ? "Editar conexão" : "Nova conexão"}
        </Typography>
      </DialogTitle>
      <DialogContent>
        <TextField
          fullWidth
          label="Nome da conexão"
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoFocus
          onKeyDown={(e) => e.key === "Enter" && handleSave()}
          sx={{ mt: 1 }}
        />
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2, justifyContent: "space-between" }}>
        {connection ? (
          <Button
            startIcon={<DeleteOutline />}
            color="error"
            onClick={handleDelete}
            disabled={loading}
            size="small"
          >
            Excluir
          </Button>
        ) : <Box />}
        <Box className="flex gap-2">
          <Button onClick={onClose} disabled={loading} size="small">Cancelar</Button>
          <Button variant="contained" onClick={handleSave} disabled={loading || !name.trim()} size="small">
            Salvar
          </Button>
        </Box>
      </DialogActions>
    </Dialog>
  );
};

export default ConnectionDialog;

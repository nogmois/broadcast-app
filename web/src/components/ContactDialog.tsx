import { useEffect, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Typography,
  Box,
} from "@mui/material";
import toast from "react-hot-toast";
import { useAuth } from "../contexts/AuthContext";
import { createContact, updateContact } from "../services/contactService";
import { Contact } from "../types";

interface Props {
  open: boolean;
  contact: Contact | null;
  connectionId: string;
  onClose: () => void;
}

const ContactDialog = ({ open, contact, connectionId, onClose }: Props) => {
  const { user } = useAuth();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setName(contact?.name ?? "");
    setPhone(contact?.phone ?? "");
  }, [contact, open]);

  const handleSave = async () => {
    if (!name.trim() || !phone.trim() || !user) return;
    setLoading(true);
    try {
      if (contact) {
        await updateContact(contact.id, name, phone);
        toast.success("Contato atualizado!");
      } else {
        await createContact(user.uid, connectionId, name, phone);
        toast.success("Contato adicionado!");
      }
      onClose();
    } catch {
      toast.error("Erro ao salvar contato.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>
        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
          {contact ? "Editar contato" : "Novo contato"}
        </Typography>
      </DialogTitle>
      <DialogContent>
        <Box className="flex flex-col gap-3 pt-1">
          <TextField
            fullWidth
            label="Nome"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
          />
          <TextField
            fullWidth
            label="Telefone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+55 11 99999-9999"
            onKeyDown={(e) => e.key === "Enter" && handleSave()}
          />
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={loading}>Cancelar</Button>
        <Button
          variant="contained"
          onClick={handleSave}
          disabled={loading || !name.trim() || !phone.trim()}
        >
          Salvar
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ContactDialog;

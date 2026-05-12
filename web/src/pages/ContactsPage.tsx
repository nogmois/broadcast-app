import { useState } from "react";
import {
  Box,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Tooltip,
  Skeleton,
  TextField,
  InputAdornment,
} from "@mui/material";
import {
  Add,
  EditOutlined,
  DeleteOutline,
  SearchOutlined,
  PersonOutline,
} from "@mui/icons-material";
import toast from "react-hot-toast";
import { useAuth } from "../contexts/AuthContext";
import { useContacts } from "../hooks/useFirestore";
import { deleteContact } from "../services/contactService";
import { Connection, Contact } from "../types";
import ContactDialog from "../components/ContactDialog";

interface Props {
  connection: Connection;
}

const ContactsPage = ({ connection }: Props) => {
  const { user } = useAuth();
  const { contacts, loading } = useContacts(user?.uid, connection.id);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Contact | null>(null);

  const filtered = contacts.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search)
  );

  const handleDelete = async (c: Contact) => {
    try {
      await deleteContact(c.id);
      toast.success("Contato excluído.");
    } catch {
      toast.error("Erro ao excluir contato.");
    }
  };

  return (
    <Box className="h-full flex flex-col">
      {/* Header */}
      <Box className="flex items-center justify-between mb-6">
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700, letterSpacing: "-0.5px" }}>
            Contatos
          </Typography>
          <Typography variant="body2" sx={{ color: "#64748b", mt: 0.25 }}>
            {connection.name} · {contacts.length} contato{contacts.length !== 1 ? "s" : ""}
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => { setEditTarget(null); setDialogOpen(true); }}
          sx={{ background: "linear-gradient(135deg, #0284c7, #38bdf8)", fontWeight: 600 }}
        >
          Novo contato
        </Button>
      </Box>

      {/* Search */}
      <TextField
        placeholder="Buscar por nome ou telefone..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        sx={{ mb: 3, maxWidth: 400 }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchOutlined sx={{ color: "#475569", fontSize: 18 }} />
            </InputAdornment>
          ),
        }}
      />

      {/* Table */}
      <TableContainer sx={{ flex: 1, background: "rgba(15,25,35,0.5)", borderRadius: 2, border: "1px solid rgba(148,163,184,0.07)" }}>
        <Table stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell sx={{ background: "rgba(10,18,28,0.9)", color: "#475569", fontWeight: 600, fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.06em" }}>Nome</TableCell>
              <TableCell sx={{ background: "rgba(10,18,28,0.9)", color: "#475569", fontWeight: 600, fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.06em" }}>Telefone</TableCell>
              <TableCell align="right" sx={{ background: "rgba(10,18,28,0.9)", width: 80 }} />
            </TableRow>
          </TableHead>
          <TableBody>
            {loading
              ? Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton variant="text" width={140} /></TableCell>
                  <TableCell><Skeleton variant="text" width={120} /></TableCell>
                  <TableCell />
                </TableRow>
              ))
              : filtered.length === 0
              ? (
                <TableRow>
                  <TableCell colSpan={3}>
                    <Box className="flex flex-col items-center py-12 gap-2">
                      <PersonOutline sx={{ fontSize: 40, color: "#1e293b" }} />
                      <Typography variant="body2" sx={{ color: "#475569" }}>
                        {search ? "Nenhum resultado encontrado." : "Nenhum contato ainda. Adicione o primeiro!"}
                      </Typography>
                    </Box>
                  </TableCell>
                </TableRow>
              )
              : filtered.map((c) => (
                <TableRow key={c.id} hover sx={{ "&:hover": { background: "rgba(56,189,248,0.03)" } }}>
                  <TableCell sx={{ fontWeight: 500 }}>{c.name}</TableCell>
                  <TableCell sx={{ color: "#64748b", fontFamily: "'JetBrains Mono', monospace", fontSize: "0.85rem" }}>{c.phone}</TableCell>
                  <TableCell align="right">
                    <Box className="flex gap-1 justify-end">
                      <Tooltip title="Editar">
                        <IconButton size="small" onClick={() => { setEditTarget(c); setDialogOpen(true); }} sx={{ color: "#64748b", "&:hover": { color: "#38bdf8" } }}>
                          <EditOutlined fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Excluir">
                        <IconButton size="small" onClick={() => handleDelete(c)} sx={{ color: "#64748b", "&:hover": { color: "#f87171" } }}>
                          <DeleteOutline fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </TableCell>
                </TableRow>
              ))
            }
          </TableBody>
        </Table>
      </TableContainer>

      <ContactDialog
        open={dialogOpen}
        contact={editTarget}
        connectionId={connection.id}
        onClose={() => setDialogOpen(false)}
      />
    </Box>
  );
};

export default ContactsPage;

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
  Checkbox,
  FormControlLabel,
  Divider,
  Chip,
  FormGroup,
  InputAdornment,
  Switch,
} from "@mui/material";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs, { Dayjs } from "dayjs";
import "dayjs/locale/pt-br";
import { SearchOutlined, ScheduleOutlined } from "@mui/icons-material";
import toast from "react-hot-toast";
import { useAuth } from "../contexts/AuthContext";
import { useContacts } from "../hooks/useFirestore";
import { createMessage, updateMessage } from "../services/messageService";
import { Connection, Message } from "../types";

interface Props {
  open: boolean;
  message: Message | null;
  connection: Connection;
  onClose: () => void;
}

const MessageDialog = ({ open, message, connection, onClose }: Props) => {
  const { user } = useAuth();
  const { contacts } = useContacts(user?.uid, connection.id);
  const [text, setText] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [scheduleEnabled, setScheduleEnabled] = useState(false);
  const [scheduledAt, setScheduledAt] = useState<Dayjs | null>(dayjs().add(1, "hour"));
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      setText(message?.text ?? "");
      setSelectedIds(message?.contactIds ?? []);
      const hasSchedule = !!message?.scheduledAt && message.status === "scheduled";
      setScheduleEnabled(hasSchedule);
      setScheduledAt(hasSchedule && message?.scheduledAt ? dayjs(message.scheduledAt) : dayjs().add(1, "hour"));
      setSearch("");
    }
  }, [open, message]);

  const filteredContacts = contacts.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.phone.includes(search)
  );

  const toggleContact = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleAll = () => {
    setSelectedIds(
      selectedIds.length === filteredContacts.length
        ? []
        : filteredContacts.map((c) => c.id)
    );
  };

  const handleSave = async () => {
    if (!text.trim() || selectedIds.length === 0 || !user) return;
    setLoading(true);
    try {
      const dateToSave = scheduleEnabled && scheduledAt ? scheduledAt.toDate() : null;
      if (message) {
        await updateMessage(message.id, text, selectedIds, dateToSave);
        toast.success("Mensagem atualizada!");
      } else {
        await createMessage(user.uid, connection.id, text, selectedIds, dateToSave);
        toast.success(scheduleEnabled ? "Mensagem agendada!" : "Mensagem enviada!");
      }
      onClose();
    } catch {
      toast.error("Erro ao salvar mensagem.");
    } finally {
      setLoading(false);
    }
  };

  const allSelected = filteredContacts.length > 0 && filteredContacts.every((c) => selectedIds.includes(c.id));

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="pt-br">
      <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
            {message ? "Editar mensagem" : "Nova mensagem"}
          </Typography>
          <Typography variant="caption" sx={{ color: "#64748b" }}>
            {connection.name}
          </Typography>
        </DialogTitle>

        <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
          {/* Message text */}
          <TextField
            fullWidth
            multiline
            rows={4}
            label="Texto da mensagem"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Digite o texto do disparo..."
            autoFocus
          />

          <Divider sx={{ borderColor: "rgba(148,163,184,0.08)" }} />

          {/* Contacts selection */}
          <Box>
            <Box className="flex items-center justify-between mb-2">
              <Typography variant="body2" sx={{ fontWeight: 600, color: "#94a3b8" }}>
                Destinatários
              </Typography>
              {selectedIds.length > 0 && (
                <Chip
                  label={`${selectedIds.length} selecionado${selectedIds.length > 1 ? "s" : ""}`}
                  size="small"
                  color="primary"
                  sx={{ height: 20, fontSize: "0.7rem" }}
                />
              )}
            </Box>

            <TextField
              fullWidth
              size="small"
              placeholder="Buscar contato..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              sx={{ mb: 1.5 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchOutlined sx={{ fontSize: 16, color: "#475569" }} />
                  </InputAdornment>
                ),
              }}
            />

            {contacts.length === 0 ? (
              <Typography variant="caption" sx={{ color: "#475569" }}>
                Nenhum contato nesta conexão.
              </Typography>
            ) : (
              <Box sx={{ maxHeight: 200, overflow: "auto", border: "1px solid rgba(148,163,184,0.08)", borderRadius: 1.5, p: 1 }}>
                <FormControlLabel
                  control={
                    <Checkbox
                      size="small"
                      checked={allSelected}
                      indeterminate={selectedIds.length > 0 && !allSelected}
                      onChange={toggleAll}
                    />
                  }
                  label={<Typography variant="body2" sx={{ fontWeight: 600, color: "#94a3b8", fontSize: "0.8rem" }}>Selecionar todos</Typography>}
                  sx={{ ml: 0, mb: 0.5, width: "100%" }}
                />
                <Divider sx={{ borderColor: "rgba(148,163,184,0.08)", mb: 0.5 }} />
                <FormGroup>
                  {filteredContacts.map((c) => (
                    <FormControlLabel
                      key={c.id}
                      control={
                        <Checkbox
                          size="small"
                          checked={selectedIds.includes(c.id)}
                          onChange={() => toggleContact(c.id)}
                        />
                      }
                      label={
                        <Box>
                          <Typography variant="body2" sx={{ fontSize: "0.82rem" }}>{c.name}</Typography>
                          <Typography variant="caption" sx={{ color: "#475569", fontFamily: "'JetBrains Mono', monospace" }}>{c.phone}</Typography>
                        </Box>
                      }
                      sx={{ ml: 0, alignItems: "flex-start", py: 0.25 }}
                    />
                  ))}
                </FormGroup>
              </Box>
            )}
          </Box>

          <Divider sx={{ borderColor: "rgba(148,163,184,0.08)" }} />

          {/* Scheduling */}
          <Box>
            <FormControlLabel
              control={
                <Switch
                  checked={scheduleEnabled}
                  onChange={(e) => setScheduleEnabled(e.target.checked)}
                  size="small"
                />
              }
              label={
                <Box className="flex items-center gap-1">
                  <ScheduleOutlined sx={{ fontSize: 16, color: scheduleEnabled ? "#fbbf24" : "#475569" }} />
                  <Typography variant="body2" sx={{ fontWeight: 500, color: scheduleEnabled ? "#fbbf24" : "#64748b" }}>
                    Agendar envio
                  </Typography>
                </Box>
              }
            />
            {scheduleEnabled && (
              <Box sx={{ mt: 1.5 }}>
                <DateTimePicker
                  label="Data e hora do disparo"
                  value={scheduledAt}
                  onChange={setScheduledAt}
                  minDateTime={dayjs()}
                  slotProps={{ textField: { size: "small", fullWidth: true } }}
                />
              </Box>
            )}
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose} disabled={loading}>Cancelar</Button>
          <Button
            variant="contained"
            onClick={handleSave}
            disabled={loading || !text.trim() || selectedIds.length === 0}
            sx={{ background: "linear-gradient(135deg, #0284c7, #38bdf8)", fontWeight: 600 }}
          >
            {scheduleEnabled ? "Agendar" : "Enviar"}
          </Button>
        </DialogActions>
      </Dialog>
    </LocalizationProvider>
  );
};

export default MessageDialog;

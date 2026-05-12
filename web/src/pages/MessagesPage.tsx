import React from "react";
import { useState } from "react";
import {
  Box,
  Typography,
  Button,
  Chip,
  IconButton,
  Tooltip,
  Skeleton,
  ToggleButton,
  ToggleButtonGroup,
  Card,
  CardContent,
  Divider,
} from "@mui/material";
import {
  Add,
  EditOutlined,
  DeleteOutline,
  SendOutlined,
  ScheduleOutlined,
  CheckCircleOutline,
  MessageOutlined,
} from "@mui/icons-material";
import toast from "react-hot-toast";
import { useAuth } from "../contexts/AuthContext";
import { useMessages, useContacts } from "../hooks/useFirestore";
import { deleteMessage } from "../services/messageService";
import { Connection, Message, MessageStatus } from "../types";
import MessageDialog from "../components/MessageDialog";

interface Props {
  connection: Connection;
}

const statusLabel: Record<MessageStatus, string> = {
  scheduled: "Agendado",
  sent: "Enviado",
};

const statusColor: Record<MessageStatus, "warning" | "success"> = {
  scheduled: "warning",
  sent: "success",
};

const statusIcon: Record<MessageStatus, React.ReactElement> = {
  scheduled: <ScheduleOutlined sx={{ fontSize: 14 }} />,
  sent: <CheckCircleOutline sx={{ fontSize: 14 }} />,
};

const MessagesPage = ({ connection }: Props) => {
  const { user } = useAuth();
  const { messages, loading } = useMessages(user?.uid, connection.id);
  const { contacts } = useContacts(user?.uid, connection.id);
  const [filter, setFilter] = useState<"all" | MessageStatus>("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Message | null>(null);

  const filtered = messages.filter((m) => filter === "all" || m.status === filter);

  const handleDelete = async (m: Message) => {
    try {
      await deleteMessage(m.id);
      toast.success("Mensagem excluída.");
    } catch {
      toast.error("Erro ao excluir mensagem.");
    }
  };

  const getContactName = (id: string) =>
    contacts.find((c) => c.id === id)?.name ?? "Contato removido";

  const formatDate = (d: Date | null) => {
    if (!d) return "—";
    return new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(d);
  };

  return (
    <Box className="h-full flex flex-col">
      {/* Header */}
      <Box className="flex items-center justify-between mb-6">
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700, letterSpacing: "-0.5px" }}>
            Mensagens
          </Typography>
          <Typography variant="body2" sx={{ color: "#64748b", mt: 0.25 }}>
            {connection.name} · {messages.length} mensagem{messages.length !== 1 ? "s" : ""}
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => { setEditTarget(null); setDialogOpen(true); }}
          sx={{ background: "linear-gradient(135deg, #0284c7, #38bdf8)", fontWeight: 600 }}
        >
          Nova mensagem
        </Button>
      </Box>

      {/* Filter */}
      <Box className="mb-4">
        <ToggleButtonGroup
          value={filter}
          exclusive
          onChange={(_, v) => v && setFilter(v)}
          size="small"
          sx={{ "& .MuiToggleButton-root": { textTransform: "none", fontWeight: 500, px: 2, fontSize: "0.82rem" } }}
        >
          <ToggleButton value="all">Todas</ToggleButton>
          <ToggleButton value="sent">
            <CheckCircleOutline sx={{ fontSize: 14, mr: 0.75 }} /> Enviadas
          </ToggleButton>
          <ToggleButton value="scheduled">
            <ScheduleOutlined sx={{ fontSize: 14, mr: 0.75 }} /> Agendadas
          </ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {/* Messages list */}
      <Box className="flex-1 overflow-auto">
        {loading ? (
          <Box className="flex flex-col gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} variant="rounded" height={110} sx={{ borderRadius: 2 }} />
            ))}
          </Box>
        ) : filtered.length === 0 ? (
          <Box className="flex flex-col items-center py-20 gap-3">
            <Box sx={{ width: 60, height: 60, borderRadius: 3, background: "rgba(56,189,248,0.06)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <MessageOutlined sx={{ fontSize: 28, color: "#1e293b" }} />
            </Box>
            <Typography variant="body2" sx={{ color: "#475569" }}>
              {filter === "all" ? "Nenhuma mensagem ainda. Crie o primeiro disparo!" : `Nenhuma mensagem com status "${statusLabel[filter as MessageStatus]}".`}
            </Typography>
          </Box>
        ) : (
          <Box className="flex flex-col gap-3">
            {filtered.map((m) => (
              <Card key={m.id} sx={{ background: "rgba(15,25,35,0.6)", border: "1px solid rgba(148,163,184,0.07)", "&:hover": { borderColor: "rgba(56,189,248,0.12)" }, transition: "border-color 0.2s" }}>
                <CardContent sx={{ p: 2.5 }}>
                  <Box className="flex items-start justify-between gap-3">
                    {/* Text preview */}
                    <Box className="flex-1 min-w-0">
                      <Box className="flex items-center gap-2 mb-2">
                        <Chip
                          icon={statusIcon[m.status]}
                          label={statusLabel[m.status]}
                          color={statusColor[m.status]}
                          size="small"
                          sx={{ height: 22, fontSize: "0.7rem", fontWeight: 600 }}
                        />
                        <Typography variant="caption" sx={{ color: "#475569" }}>
                          {m.status === "scheduled" ? `Agendado para ${formatDate(m.scheduledAt)}` : `Enviado em ${formatDate(m.sentAt ?? m.createdAt)}`}
                        </Typography>
                      </Box>

                      <Typography
                        variant="body2"
                        sx={{
                          color: "#cbd5e1",
                          fontStyle: "normal",
                          overflow: "hidden",
                          display: "-webkit-box",
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: "vertical",
                          lineHeight: 1.6,
                          mb: 2,
                        }}
                      >
                        {m.text}
                      </Typography>

                      <Divider sx={{ borderColor: "rgba(148,163,184,0.06)", mb: 1.5 }} />

                      {/* Recipients */}
                      <Box className="flex items-center gap-2">
                        <SendOutlined sx={{ fontSize: 13, color: "#475569" }} />
                        <Typography variant="caption" sx={{ color: "#475569", mr: 1 }}>
                          Para:
                        </Typography>
                        <Box className="flex flex-wrap gap-1">
                          {m.contactIds.slice(0, 4).map((cid) => (
                            <Chip
                              key={cid}
                              label={getContactName(cid)}
                              size="small"
                              variant="outlined"
                              sx={{ height: 18, fontSize: "0.68rem", borderColor: "rgba(148,163,184,0.15)", color: "#94a3b8" }}
                            />
                          ))}
                          {m.contactIds.length > 4 && (
                            <Chip
                              label={`+${m.contactIds.length - 4}`}
                              size="small"
                              sx={{ height: 18, fontSize: "0.68rem", background: "rgba(56,189,248,0.08)", color: "#38bdf8" }}
                            />
                          )}
                        </Box>
                      </Box>
                    </Box>

                    {/* Actions */}
                    <Box className="flex flex-col gap-1">
                      <Tooltip title="Editar">
                        <IconButton size="small" onClick={() => { setEditTarget(m); setDialogOpen(true); }} sx={{ color: "#475569", "&:hover": { color: "#38bdf8" } }}>
                          <EditOutlined fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Excluir">
                        <IconButton size="small" onClick={() => handleDelete(m)} sx={{ color: "#475569", "&:hover": { color: "#f87171" } }}>
                          <DeleteOutline fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            ))}
          </Box>
        )}
      </Box>

      <MessageDialog
        open={dialogOpen}
        message={editTarget}
        connection={connection}
        onClose={() => setDialogOpen(false)}
      />
    </Box>
  );
};

export default MessagesPage;

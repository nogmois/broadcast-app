import React, { useState } from "react";
import {
  Box,
  Typography,
  List,
  ListItemButton,
  ListItemText,
  IconButton,
  Tooltip,
  Divider,
  Avatar,
  Skeleton,
} from "@mui/material";
import {
  Bolt,
  Add,
  LogoutOutlined,
  WifiOutlined,
  KeyboardArrowRight,
} from "@mui/icons-material";
import { useAuth } from "../contexts/AuthContext";
import { signOut } from "../services/authService";
import { useConnections } from "../hooks/useFirestore";
import { Connection } from "../types";
import ConnectionDialog from "./ConnectionDialog";

interface Props {
  selectedConnection: Connection | null;
  onSelectConnection: (c: Connection) => void;
}

const Sidebar = ({ selectedConnection, onSelectConnection }: Props) => {
  const { user } = useAuth();
  const { connections, loading } = useConnections(user?.uid);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Connection | null>(null);

  const handleEdit = (e: React.MouseEvent, c: Connection) => {
    e.stopPropagation();
    setEditTarget(c);
    setDialogOpen(true);
  };

  return (
    <Box
      sx={{
        width: 260,
        flexShrink: 0,
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        background: "rgba(10,18,28,0.95)",
        borderRight: "1px solid rgba(148,163,184,0.07)",
      }}
    >
      {/* Header */}
      <Box className="flex items-center gap-2 px-4 py-4">
        <Box sx={{ width: 30, height: 30, borderRadius: 1.5, background: "linear-gradient(135deg, #38bdf8, #818cf8)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Bolt sx={{ fontSize: 16, color: "#fff" }} />
        </Box>
        <Typography variant="subtitle1" sx={{ fontWeight: 700, letterSpacing: "-0.3px" }}>
          Broadcast
        </Typography>
      </Box>

      <Divider sx={{ borderColor: "rgba(148,163,184,0.06)" }} />

      {/* Connections */}
      <Box className="flex items-center justify-between px-4 pt-4 pb-2">
        <Typography variant="caption" sx={{ color: "#475569", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em" }}>
          Conexões
        </Typography>
        <Tooltip title="Nova conexão">
          <IconButton size="small" onClick={() => { setEditTarget(null); setDialogOpen(true); }} sx={{ color: "#38bdf8", "&:hover": { background: "rgba(56,189,248,0.1)" } }}>
            <Add fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>

      <List dense sx={{ flex: 1, overflow: "auto", px: 1 }}>
        {loading
          ? Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} variant="rounded" height={36} sx={{ mb: 0.5, borderRadius: 1.5 }} />
            ))
          : connections.length === 0
          ? (
            <Box className="flex flex-col items-center gap-2 py-6">
              <WifiOutlined sx={{ color: "#334155", fontSize: 32 }} />
              <Typography variant="caption" sx={{ color: "#475569", textAlign: "center" }}>
                Nenhuma conexão.<br />Crie sua primeira.
              </Typography>
            </Box>
          )
          : connections.map((c) => (
            <ListItemButton
              key={c.id}
              selected={selectedConnection?.id === c.id}
              onClick={() => onSelectConnection(c)}
              onDoubleClick={(e) => handleEdit(e, c)}
              sx={{
                borderRadius: 1.5,
                mb: 0.25,
                "&.Mui-selected": {
                  background: "rgba(56,189,248,0.1)",
                  "& .MuiListItemText-primary": { color: "#38bdf8" },
                },
                "&:hover .arrow-icon": { opacity: 1 },
              }}
            >
              <Box sx={{ width: 6, height: 6, borderRadius: "50%", background: "#38bdf8", mr: 1.5, flexShrink: 0, opacity: 0.5 }} />
              <ListItemText
                primary={c.name}
                primaryTypographyProps={{ fontSize: "0.85rem", fontWeight: 500, noWrap: true }}
              />
              <KeyboardArrowRight
                className="arrow-icon"
                sx={{ fontSize: 16, color: "#64748b", opacity: 0, transition: "opacity 0.15s" }}
              />
            </ListItemButton>
          ))
        }
      </List>

      <Divider sx={{ borderColor: "rgba(148,163,184,0.06)" }} />

      {/* User footer */}
      <Box className="flex items-center gap-2 px-4 py-3">
        <Avatar sx={{ width: 28, height: 28, fontSize: "0.7rem", background: "linear-gradient(135deg, #38bdf8, #818cf8)" }}>
          {user?.email?.charAt(0).toUpperCase()}
        </Avatar>
        <Typography variant="caption" sx={{ color: "#64748b", flex: 1 }} noWrap>
          {user?.email}
        </Typography>
        <Tooltip title="Sair">
          <IconButton size="small" onClick={signOut} sx={{ color: "#475569", "&:hover": { color: "#f87171" } }}>
            <LogoutOutlined fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>

      <ConnectionDialog
        open={dialogOpen}
        connection={editTarget}
        onClose={() => setDialogOpen(false)}
      />
    </Box>
  );
};

export default Sidebar;

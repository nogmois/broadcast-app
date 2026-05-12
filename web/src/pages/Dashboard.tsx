import { useState } from "react";
import {
  Box,
  Tabs,
  Tab,
  Typography,
} from "@mui/material";
import { PersonOutline, MessageOutlined, WifiOutlined } from "@mui/icons-material";
import { Connection } from "../types";
import ContactsPage from "./ContactsPage";
import MessagesPage from "./MessagesPage";

interface Props {
  connection: Connection | null;
}

const Dashboard = ({ connection }: Props) => {
  const [tab, setTab] = useState(0);

  if (!connection) {
    return (
      <Box className="flex-1 flex flex-col items-center justify-center gap-4" sx={{ background: "rgba(8,13,20,0.5)" }}>
        <Box sx={{ width: 72, height: 72, borderRadius: 4, background: "rgba(56,189,248,0.05)", border: "1px solid rgba(56,189,248,0.08)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <WifiOutlined sx={{ fontSize: 36, color: "#1e293b" }} />
        </Box>
        <Typography variant="body1" sx={{ color: "#334155", fontWeight: 500 }}>
          Selecione uma conexão para começar
        </Typography>
        <Typography variant="body2" sx={{ color: "#1e293b" }}>
          ou crie uma nova na barra lateral
        </Typography>
      </Box>
    );
  }

  return (
    <Box className="flex-1 flex flex-col min-h-0" sx={{ background: "linear-gradient(180deg, rgba(10,18,28,0.4) 0%, transparent 100%)" }}>
      {/* Tab navigation */}
      <Box sx={{ borderBottom: "1px solid rgba(148,163,184,0.07)", px: 4, pt: 2 }}>
        <Tabs
          value={tab}
          onChange={(_, v) => setTab(v)}
          sx={{
            "& .MuiTab-root": {
              textTransform: "none",
              fontWeight: 500,
              fontSize: "0.875rem",
              minHeight: 44,
              gap: 1,
            },
          }}
        >
          <Tab icon={<PersonOutline sx={{ fontSize: 18 }} />} iconPosition="start" label="Contatos" />
          <Tab icon={<MessageOutlined sx={{ fontSize: 18 }} />} iconPosition="start" label="Mensagens" />
        </Tabs>
      </Box>

      {/* Content */}
      <Box className="flex-1 overflow-hidden p-6">
        {tab === 0 && <ContactsPage connection={connection} />}
        {tab === 1 && <MessagesPage connection={connection} />}
      </Box>
    </Box>
  );
};

export default Dashboard;

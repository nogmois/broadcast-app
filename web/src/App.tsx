import { useState } from "react";
import { Box, CircularProgress } from "@mui/material";
import { useAuth } from "./contexts/AuthContext";
import AuthPage from "./pages/AuthPage";
import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import { Connection } from "./types";

const App = () => {
  const { user, loading } = useAuth();
  const [selectedConnection, setSelectedConnection] = useState<Connection | null>(null);

  if (loading) {
    return (
      <Box className="min-h-screen flex items-center justify-center" sx={{ background: "#080d14" }}>
        <CircularProgress sx={{ color: "#38bdf8" }} />
      </Box>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  return (
    <Box className="flex min-h-screen" sx={{ background: "#080d14" }}>
      <Sidebar
        selectedConnection={selectedConnection}
        onSelectConnection={setSelectedConnection}
      />
      <Dashboard connection={selectedConnection} />
    </Box>
  );
};

export default App;

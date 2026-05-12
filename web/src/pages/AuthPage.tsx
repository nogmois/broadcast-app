import React, { useState } from "react";
import {
  Box,
  Button,
  TextField,
  Typography,
  Tab,
  Tabs,
  InputAdornment,
  IconButton,
  Alert,
} from "@mui/material";
import { Visibility, VisibilityOff, Bolt } from "@mui/icons-material";
import { signIn, signUp } from "../services/authService";

const AuthPage = () => {
  const [tab, setTab] = useState(0);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (tab === 0) {
        await signIn(email, password);
      } else {
        await signUp(email, password);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Erro desconhecido";
      if (msg.includes("user-not-found") || msg.includes("wrong-password") || msg.includes("invalid-credential")) {
        setError("Email ou senha incorretos.");
      } else if (msg.includes("email-already-in-use")) {
        setError("Este email já está cadastrado.");
      } else if (msg.includes("weak-password")) {
        setError("A senha deve ter pelo menos 6 caracteres.");
      } else {
        setError("Erro ao autenticar. Tente novamente.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box className="min-h-screen flex items-center justify-center" sx={{ background: "linear-gradient(135deg, #080d14 0%, #0a1628 50%, #080d14 100%)" }}>
      {/* Background glow */}
      <Box sx={{ position: "fixed", top: "20%", left: "50%", transform: "translateX(-50%)", width: 600, height: 600, borderRadius: "50%", background: "radial-gradient(circle, rgba(56,189,248,0.06) 0%, transparent 70%)", pointerEvents: "none" }} />

      <Box
        component="form"
        onSubmit={handleSubmit}
        sx={{
          width: "100%",
          maxWidth: 420,
          p: 4,
          borderRadius: 3,
          background: "rgba(15,25,35,0.9)",
          border: "1px solid rgba(56,189,248,0.12)",
          backdropFilter: "blur(20px)",
          boxShadow: "0 25px 50px rgba(0,0,0,0.5), 0 0 80px rgba(56,189,248,0.04)",
        }}
      >
        {/* Logo */}
        <Box className="flex items-center gap-2 mb-6">
          <Box sx={{ width: 36, height: 36, borderRadius: 2, background: "linear-gradient(135deg, #38bdf8, #818cf8)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Bolt sx={{ fontSize: 20, color: "#fff" }} />
          </Box>
          <Typography variant="h5" sx={{ fontWeight: 700, color: "#f1f5f9", letterSpacing: "-0.5px" }}>
            Broadcast
          </Typography>
        </Box>

        <Typography variant="body2" sx={{ color: "#64748b", mb: 3 }}>
          Plataforma de disparos inteligentes
        </Typography>

        <Tabs
          value={tab}
          onChange={(_, v) => { setTab(v); setError(""); }}
          sx={{ mb: 3, "& .MuiTab-root": { textTransform: "none", fontWeight: 500 } }}
        >
          <Tab label="Entrar" />
          <Tab label="Criar conta" />
        </Tabs>

        {error && <Alert severity="error" sx={{ mb: 2, fontSize: "0.8rem" }}>{error}</Alert>}

        <TextField
          fullWidth
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          sx={{ mb: 2 }}
        />
        <TextField
          fullWidth
          label="Senha"
          type={showPass ? "text" : "password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          sx={{ mb: 3 }}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton onClick={() => setShowPass(!showPass)} size="small">
                  {showPass ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                </IconButton>
              </InputAdornment>
            ),
          }}
        />

        <Button
          type="submit"
          fullWidth
          variant="contained"
          disabled={loading}
          sx={{
            py: 1.25,
            background: "linear-gradient(135deg, #0284c7, #38bdf8)",
            fontWeight: 600,
            fontSize: "0.95rem",
            "&:hover": { background: "linear-gradient(135deg, #0369a1, #0284c7)" },
          }}
        >
          {loading ? "Aguarde..." : tab === 0 ? "Entrar" : "Criar conta"}
        </Button>
      </Box>
    </Box>
  );
};

export default AuthPage;

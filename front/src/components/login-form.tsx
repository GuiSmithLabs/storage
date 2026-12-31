"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useTranslation } from "react-i18next";
import { useLogin } from "@/hooks/use-login/use-login";

export function LoginForm() {
  const { t } = useTranslation();
  const { login, submitting, error } = useLogin();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void login({ email, password });
  };

  return (
    <Box sx={{ minHeight: "100vh", display: "grid", placeItems: "center", p: 2 }}>
      <Paper
        component="form"
        onSubmit={handleSubmit}
        sx={{ p: { xs: 3, sm: 4 }, width: "100%", maxWidth: 400 }}
      >
        <Typography variant="h5" component="h1" gutterBottom>
          {t("login.title")}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          {t("login.subtitle")}
        </Typography>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {t(`login.${error}`)}
          </Alert>
        )}
        <TextField
          label={t("login.email")}
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="username"
          required
          fullWidth
          margin="normal"
        />
        <TextField
          label={t("login.password")}
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete="current-password"
          required
          fullWidth
          margin="normal"
        />
        <Button
          type="submit"
          variant="contained"
          size="large"
          fullWidth
          disabled={submitting}
          sx={{ mt: 2 }}
        >
          {submitting ? t("login.submitting") : t("login.submit")}
        </Button>
      </Paper>
    </Box>
  );
}

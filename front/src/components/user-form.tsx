"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import NextLink from "next/link";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import FormControlLabel from "@mui/material/FormControlLabel";
import Switch from "@mui/material/Switch";
import TextField from "@mui/material/TextField";
import { useTranslation } from "react-i18next";
import type { User } from "@/clients/user-client/user-client";
import { useSaveUser } from "@/hooks/use-save-user/use-save-user";
import { useSession } from "@/hooks/use-session/use-session";
import { ROUTES } from "@/lib/routes/routes";

// Mesmo formulário para criar (sem `user`) e editar (com `user`)
export function UserForm({ user }: { user?: User }) {
  const { t } = useTranslation();
  const { save, saving, error } = useSaveUser(user?.id);
  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [password, setPassword] = useState("");
  const [active, setActive] = useState(user?.active ?? true);
  const session = useSession();

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    // Na edição a senha só é enviada se preenchida
    void save({ name, email, ...(password ? { password } : {}), ...(user ? { active } : {}) });
  };

  return (
    <Paper component="form" onSubmit={handleSubmit} sx={{ p: { xs: 2, sm: 3 }, maxWidth: 520 }}>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {t(`users.errors.${error}`)}
        </Alert>
      )}
      <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap" }}>
        <Button type="submit" variant="contained" disabled={saving}>
          {saving ? t("users.form.saving") : t("users.form.save")}
        </Button>
        <Button component={NextLink} href={ROUTES.users} color="inherit" disabled={saving}>
          {t("users.form.cancel")}
        </Button>
      </Box>
      {user && (
        <FormControlLabel
          sx={{ display: "flex", mt: 2 }}
          control={
            <Switch
              checked={active}
              disabled={session.user?.id === user.id}
              onChange={(event) => setActive(event.target.checked)}
            />
          }
          label={t("users.form.active")}
        />
      )}
      <TextField
        label={t("users.form.name")}
        value={name}
        onChange={(event) => setName(event.target.value)}
        slotProps={{ htmlInput: { minLength: 2, maxLength: 255 } }}
        required
        fullWidth
        margin="normal"
      />
      <TextField
        label={t("users.form.email")}
        type="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        required
        fullWidth
        margin="normal"
      />
      <TextField
        label={t("users.form.password")}
        type="password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        helperText={user ? t("users.form.passwordHelpEdit") : t("users.form.passwordHelpNew")}
        slotProps={{ htmlInput: { minLength: 6 } }}
        autoComplete="new-password"
        required={!user}
        fullWidth
        margin="normal"
      />
      {user && (
        <Box>
          <Button component={NextLink} href={ROUTES.history("user", user.id)}>
            {t("history.view")}
          </Button>
        </Box>
      )}
    </Paper>
  );
}

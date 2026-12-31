"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import TextField from "@mui/material/TextField";
import { useTranslation } from "react-i18next";

interface TokenNameDialogProps {
  title: string;
  initialName?: string;
  onSubmit: (name: string) => void;
  onClose: () => void;
}

// Montado só quando aberto, então o campo sempre começa com o nome atual
export function TokenNameDialog({ title, initialName, onSubmit, onClose }: TokenNameDialogProps) {
  const { t } = useTranslation();
  const [name, setName] = useState(initialName ?? "");

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit(name);
    onClose();
  };

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="xs">
      <form onSubmit={handleSubmit}>
        <DialogTitle>{title}</DialogTitle>
        <DialogContent>
          <TextField
            label={t("tokens.name")}
            value={name}
            onChange={(event) => setName(event.target.value)}
            slotProps={{ htmlInput: { maxLength: 100, pattern: ".*\\S.*" } }}
            autoFocus
            required
            fullWidth
            margin="dense"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} color="inherit">
            {t("common.cancel")}
          </Button>
          <Button type="submit" variant="contained">
            {t("common.save")}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

"use client";

import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import IconButton from "@mui/material/IconButton";
import TextField from "@mui/material/TextField";
import { useTranslation } from "react-i18next";

export function CreatedTokenDialog({ value, onClose }: { value: string; onClose: () => void }) {
  const { t } = useTranslation();

  return (
    <Dialog
      open
      // O token não pode ser exibido de novo: só fecha pelo botão, nunca por clique fora ou Esc
      onClose={() => undefined}
      fullWidth
      maxWidth="sm"
    >
      <DialogTitle>{t("tokens.createdTitle")}</DialogTitle>
      <DialogContent>
        <Alert severity="warning" sx={{ mb: 2 }}>
          {t("tokens.createdWarning")}
        </Alert>
        <TextField
          value={value}
          fullWidth
          slotProps={{
            input: {
              readOnly: true,
              sx: { fontFamily: "monospace" },
              endAdornment: (
                <IconButton
                  aria-label={t("tokens.copy")}
                  // Sem permissão a cópia falha; o token continua selecionável no campo
                  // Fora de HTTPS o navegador não expõe a área de transferência
                  onClick={() => navigator.clipboard?.writeText(value).catch(() => undefined)}
                >
                  <ContentCopyIcon fontSize="small" />
                </IconButton>
              ),
            },
          }}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} variant="contained">
          {t("tokens.createdDone")}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

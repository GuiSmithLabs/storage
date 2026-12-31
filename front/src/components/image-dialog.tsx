"use client";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import { useTranslation } from "react-i18next";

export function ImageDialog(props: { name: string; url: string; onClose: () => void }) {
  const { name, url, onClose } = props;
  const { t } = useTranslation();

  return (
    <Dialog open onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ overflowWrap: "anywhere" }}>{name}</DialogTitle>
      <DialogContent>
        {/* Export estático: não há otimizador de imagem do Next */}
        <Box
          component="img"
          src={url}
          alt={name}
          sx={{ display: "block", maxWidth: "100%", maxHeight: "65vh", mx: "auto" }}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{t("common.close")}</Button>
      </DialogActions>
    </Dialog>
  );
}

"use client";

import NextLink from "next/link";
import CloseIcon from "@mui/icons-material/Close";
import DescriptionIcon from "@mui/icons-material/Description";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { useTranslation } from "react-i18next";
import { isViewableImage } from "@/lib/viewable-image/viewable-image";
import type { EntryMenuItem } from "./entry-menu";

interface FileDialogProps {
  name: string;
  url: string;
  mimeType: string;
  actions: EntryMenuItem[];
  errorKey: string | null;
  onClose: () => void;
}

export function FileDialog(props: FileDialogProps) {
  const { name, url, mimeType, actions, errorKey, onClose } = props;
  const { t } = useTranslation();

  return (
    <Dialog open onClose={onClose} maxWidth="md" fullWidth>
      {/* Nome à esquerda e ações no canto superior direito; no celular elas descem uma linha */}
      <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", pr: 1 }}>
        <DialogTitle sx={{ flex: "1 1 240px", minWidth: 0, overflowWrap: "anywhere" }}>
          {name}
        </DialogTitle>
        <Box
          sx={{ display: "flex", flexWrap: "wrap", justifyContent: "flex-end", ml: "auto", pl: 1 }}
        >
          {actions.map((action) => (
            <Tooltip key={action.labelKey} title={t(action.labelKey)}>
              {action.href ? (
                <IconButton
                  color={action.color}
                  aria-label={t(action.labelKey)}
                  component={NextLink}
                  href={action.href}
                >
                  {action.icon}
                </IconButton>
              ) : (
                <IconButton
                  color={action.color}
                  aria-label={t(action.labelKey)}
                  onClick={action.onClick}
                >
                  {action.icon}
                </IconButton>
              )}
            </Tooltip>
          ))}
          <Tooltip title={t("common.close")}>
            <IconButton aria-label={t("common.close")} onClick={onClose} sx={{ ml: 1 }}>
              <CloseIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>
      <DialogContent>
        {errorKey && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {t(errorKey)}
          </Alert>
        )}
        {isViewableImage(mimeType) ? (
          // Export estático: não há otimizador de imagem do Next
          <Box
            component="img"
            src={url}
            alt={name}
            sx={{ display: "block", maxWidth: "100%", maxHeight: "65vh", mx: "auto" }}
          />
        ) : (
          <Box sx={{ textAlign: "center", py: 4 }}>
            <DescriptionIcon sx={{ fontSize: 64 }} color="disabled" />
            <Typography color="text.secondary" sx={{ my: 2 }}>
              {t("explorer.noPreview")}
            </Typography>
            <Button
              variant="outlined"
              startIcon={<OpenInNewIcon />}
              href={url}
              target="_blank"
              rel="noopener"
            >
              {t("explorer.openInNewTab")}
            </Button>
          </Box>
        )}
      </DialogContent>
    </Dialog>
  );
}

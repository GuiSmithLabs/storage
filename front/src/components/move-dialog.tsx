"use client";

import { useState } from "react";
import FolderIcon from "@mui/icons-material/Folder";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Link from "@mui/material/Link";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Typography from "@mui/material/Typography";
import { useTranslation } from "react-i18next";
import { useFolderContent } from "@/hooks/use-folder-content/use-folder-content";

interface MoveDialogProps {
  project: { id: string; name: string };
  // O que está sendo movido e onde está hoje
  entry: { id: string; name: string; parentId: string | null };
  onMove: (folderId: string | null) => void;
  onClose: () => void;
}

export function MoveDialog({ project, entry, onMove, onClose }: MoveDialogProps) {
  const { t } = useTranslation();
  const [path, setPath] = useState<{ id: string; name: string }[]>([]);
  const destination = path.at(-1)?.id ?? null;
  const { folders, loading, failed } = useFolderContent(project.id, destination);
  // Uma pasta não entra nela mesma: sem abri-la, as filhas também ficam fora de alcance
  const choices = folders.filter((folder) => folder.id !== entry.id);

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle sx={{ overflowWrap: "anywhere" }}>
        {t("explorer.moveTitle", { name: entry.name })}
      </DialogTitle>
      <DialogContent>
        <Breadcrumbs sx={{ mb: 1 }}>
          {[{ id: null, name: project.name }, ...path].map((step, index) => (
            <Link
              key={step.id ?? "root"}
              component="button"
              type="button"
              underline="hover"
              color={index === path.length ? "text.primary" : "inherit"}
              onClick={() => setPath(path.slice(0, index))}
            >
              {step.name}
            </Link>
          ))}
        </Breadcrumbs>
        {failed && <Alert severity="error">{t("explorer.errors.loadFailed")}</Alert>}
        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", p: 2 }}>
            <CircularProgress aria-label={t("common.loading")} />
          </Box>
        ) : (
          <List dense sx={{ minHeight: 120 }}>
            {choices.map((folder) => (
              <ListItemButton
                key={folder.id}
                onClick={() => setPath([...path, { id: folder.id, name: folder.name }])}
              >
                <ListItemIcon sx={{ minWidth: 36 }}>
                  <FolderIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText primary={folder.name} sx={{ overflowWrap: "anywhere" }} />
              </ListItemButton>
            ))}
            {choices.length === 0 && !failed && (
              <Typography color="text.secondary">{t("explorer.noSubfolders")}</Typography>
            )}
          </List>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="inherit">
          {t("common.cancel")}
        </Button>
        <Button
          variant="contained"
          disabled={destination === entry.parentId || loading}
          onClick={() => {
            onMove(destination);
            onClose();
          }}
        >
          {t("explorer.moveHere")}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

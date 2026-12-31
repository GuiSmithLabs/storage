"use client";

import NextLink from "next/link";
import FolderOpenIcon from "@mui/icons-material/FolderOpen";
import Alert from "@mui/material/Alert";
import Chip from "@mui/material/Chip";
import CircularProgress from "@mui/material/CircularProgress";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import { useTranslation } from "react-i18next";
import { useProjects } from "@/hooks/use-projects/use-projects";
import { ROUTES } from "@/lib/routes/routes";

export function ProjectChooser() {
  const { t } = useTranslation();
  const { projects, loading, failed } = useProjects();

  return (
    <>
      <Typography variant="h4" component="h1" gutterBottom>
        {t("explorer.title")}
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 2 }}>
        {t("explorer.chooseProject")}
      </Typography>
      {failed && <Alert severity="error">{t("projects.errors.loadFailed")}</Alert>}
      {loading && <CircularProgress aria-label={t("common.loading")} />}
      {!loading && !failed && projects.length === 0 && (
        <Typography color="text.secondary">{t("explorer.noProjects")}</Typography>
      )}
      {projects.length > 0 && (
        <Paper sx={{ maxWidth: 720 }}>
          <List>
            {projects.map((project) => (
              <ListItemButton
                key={project.id}
                component={NextLink}
                href={ROUTES.browse(project.id)}
              >
                <ListItemIcon>
                  <FolderOpenIcon />
                </ListItemIcon>
                <ListItemText primary={project.name} secondary={project.description} />
                {!project.active && <Chip size="small" label={t("projects.inactive")} />}
              </ListItemButton>
            ))}
          </List>
        </Paper>
      )}
    </>
  );
}

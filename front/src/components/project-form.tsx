"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import NextLink from "next/link";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import FormControlLabel from "@mui/material/FormControlLabel";
import Paper from "@mui/material/Paper";
import Switch from "@mui/material/Switch";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useTranslation } from "react-i18next";
import type { Project } from "@/clients/project-client/project-client";
import { useSaveProject } from "@/hooks/use-save-project/use-save-project";
import { formatSize } from "@/lib/format-size/format-size";
import { ROUTES } from "@/lib/routes/routes";
import { HistoryButton } from "./history-button";

// Mesmo formulário para criar (sem `project`) e editar (com `project`)
export function ProjectForm({ project }: { project?: Project }) {
  const { t, i18n } = useTranslation();
  const { save, saving, failed } = useSaveProject(project?.id);
  const [name, setName] = useState(project?.name ?? "");
  const [description, setDescription] = useState(project?.description ?? "");
  const [maxFileSizeMb, setMaxFileSizeMb] = useState(String(project?.maxFileSizeMb ?? 10));
  const [active, setActive] = useState(project?.active ?? true);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    // Descrição vazia vira null para limpar o campo no banco
    void save({
      name,
      description: description.trim() || null,
      maxFileSizeMb: Number(maxFileSizeMb),
      ...(project ? { active } : {}),
    });
  };

  return (
    <Paper component="form" onSubmit={handleSubmit} sx={{ p: { xs: 2, sm: 3 }, maxWidth: 720 }}>
      {failed && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {t("projects.errors.genericError")}
        </Alert>
      )}
      <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1 }}>
        {/* Os botões quebram linha no celular; o relógio fica sempre no canto */}
        <Box sx={{ display: "flex", flex: 1, gap: 1.5, flexWrap: "wrap" }}>
          <Button type="submit" variant="contained" disabled={saving}>
            {saving ? t("common.saving") : t("common.save")}
          </Button>
          <Button component={NextLink} href={ROUTES.projects} color="inherit" disabled={saving}>
            {t("common.cancel")}
          </Button>
          {project && (
            <Button
              component={NextLink}
              href={ROUTES.browse(project.id)}
              variant="outlined"
              color="primary"
              // Contorno no verde cheio: o padrão do MUI é translúcido
              sx={{ borderColor: "primary.main" }}
              endIcon={<ArrowForwardIcon />}
            >
              {t("projects.viewFiles")}
            </Button>
          )}
        </Box>
        {project && <HistoryButton type="project" id={project.id} />}
      </Box>
      {project && (
        <FormControlLabel
          sx={{ display: "flex", mt: 2 }}
          control={
            <Switch checked={active} onChange={(event) => setActive(event.target.checked)} />
          }
          label={t("projects.form.active")}
        />
      )}
      <TextField
        label={t("projects.form.name")}
        value={name}
        onChange={(event) => setName(event.target.value)}
        slotProps={{ htmlInput: { maxLength: 100 } }}
        required
        fullWidth
        margin="normal"
      />
      <TextField
        label={t("projects.form.description")}
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        slotProps={{ htmlInput: { maxLength: 500 } }}
        multiline
        minRows={2}
        fullWidth
        margin="normal"
      />
      <TextField
        label={t("projects.form.maxFileSizeMb")}
        type="number"
        value={maxFileSizeMb}
        onChange={(event) => setMaxFileSizeMb(event.target.value)}
        slotProps={{ htmlInput: { min: 1, max: 1024, step: 1 } }}
        required
        fullWidth
        margin="normal"
      />
      {project && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          {t("projects.form.usedSpace", { size: formatSize(project.size, i18n.language) })}
        </Typography>
      )}
    </Paper>
  );
}

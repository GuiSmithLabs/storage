"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Alert from "@mui/material/Alert";
import CircularProgress from "@mui/material/CircularProgress";
import Typography from "@mui/material/Typography";
import { useTranslation } from "react-i18next";
import { ProjectForm } from "@/components/project-form";
import { ProjectTokens } from "@/components/project-tokens";
import { useProject } from "@/hooks/use-project/use-project";

// A rota é estática: o id vem por query string (/projects/edit/?id=...)
function EditProject() {
  const { t } = useTranslation();
  const { project, state } = useProject(useSearchParams().get("id"));

  if (state === "loading") return <CircularProgress aria-label={t("common.loading")} />;
  if (state !== "ready" || !project) {
    return (
      <Alert severity="error">
        {t(state === "notFound" ? "projects.errors.notFound" : "projects.errors.loadFailed")}
      </Alert>
    );
  }
  return (
    <>
      <Typography variant="h4" component="h1" gutterBottom>
        {t("projects.editTitle")}
      </Typography>
      <ProjectForm project={project} />
      <ProjectTokens projectId={project.id} />
    </>
  );
}

export default function EditProjectPage() {
  return (
    <Suspense>
      <EditProject />
    </Suspense>
  );
}

"use client";

import { Suspense } from "react";
import NextLink from "next/link";
import { useSearchParams } from "next/navigation";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import { useTranslation } from "react-i18next";
import { CrumbTrail } from "@/components/crumb-trail";
import { Explorer } from "@/components/explorer";
import { ProjectChooser } from "@/components/project-chooser";
import { useFolder } from "@/hooks/use-folder/use-folder";
import { useProject } from "@/hooks/use-project/use-project";
import { useUploads } from "@/hooks/use-uploads/use-uploads";
import { browseCrumbs } from "@/lib/breadcrumbs/breadcrumbs";
import { ROUTES } from "@/lib/routes/routes";

// Onde se está vem todo da URL (/browse/?projectId=...&folderId=...): recarregar abre o mesmo lugar
function Browse() {
  const { t } = useTranslation();
  const params = useSearchParams();
  const projectId = params.get("projectId");
  const folderId = params.get("folderId");
  const uploads = useUploads();
  const { project, state: projectState } = useProject(projectId);
  const { data: folder, state: folderState } = useFolder(projectId ? folderId : null);

  if (!projectId) {
    return (
      <>
        <CrumbTrail crumbs={browseCrumbs(null)} />
        <ProjectChooser />
      </>
    );
  }

  if (projectState === "loading" || (folderId && folderState === "loading")) {
    return <CircularProgress aria-label={t("common.loading")} />;
  }

  // Pasta de outra aplicação não vale, mesmo que exista
  const current = folder && folder.projectId === projectId ? folder : null;
  if (!project || (folderId && !current)) {
    return (
      <>
        <CrumbTrail crumbs={browseCrumbs(project)} />
        <Alert
          severity="error"
          action={
            <Button
              color="inherit"
              component={NextLink}
              href={project ? ROUTES.browse(project.id) : ROUTES.browse()}
            >
              {t("common.back")}
            </Button>
          }
        >
          {t("explorer.errors.placeNotFound")}
        </Alert>
      </>
    );
  }

  return (
    <>
      <CrumbTrail crumbs={browseCrumbs(project, current?.path)} />
      {/* A chave descarta diálogos e avisos ao mudar de aplicação */}
      <Explorer key={project.id} project={project} folder={current} uploads={uploads} />
    </>
  );
}

export default function BrowsePage() {
  return (
    <Suspense>
      <Browse />
    </Suspense>
  );
}

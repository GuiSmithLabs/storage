"use client";

import Typography from "@mui/material/Typography";
import { useTranslation } from "react-i18next";
import { ProjectForm } from "@/components/project-form";

export default function NewProjectPage() {
  const { t } = useTranslation();

  return (
    <>
      <Typography variant="h4" component="h1" gutterBottom>
        {t("projects.newTitle")}
      </Typography>
      <ProjectForm />
    </>
  );
}

"use client";

import NextLink from "next/link";
import AddIcon from "@mui/icons-material/Add";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { useTranslation } from "react-i18next";
import { ProjectsGrid } from "@/components/projects-grid";
import { useProjects } from "@/hooks/use-projects/use-projects";
import { ROUTES } from "@/lib/routes/routes";

export default function ProjectsPage() {
  const { t } = useTranslation();
  const { projects, loading, failed, refreshing, reload } = useProjects();

  return (
    <>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 2,
          flexWrap: "wrap",
          mb: 3,
        }}
      >
        <Typography variant="h4" component="h1">
          {t("projects.title")}
        </Typography>
        <Button
          component={NextLink}
          href={ROUTES.newProject}
          variant="contained"
          startIcon={<AddIcon />}
        >
          {t("projects.new")}
        </Button>
      </Box>
      <ProjectsGrid
        projects={projects}
        loading={loading}
        failed={failed}
        refreshing={refreshing}
        onRefresh={reload}
      />
    </>
  );
}

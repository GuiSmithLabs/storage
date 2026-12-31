"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import { enUS, ptBR } from "@mui/x-data-grid/locales";
import Alert from "@mui/material/Alert";
import Chip from "@mui/material/Chip";
import { useTranslation } from "react-i18next";
import type { Project } from "@/clients/project-client/project-client";
import { useDateTimeFormat } from "@/hooks/use-date-time-format/use-date-time-format";
import { formatSize } from "@/lib/format-size/format-size";
import { ROUTES } from "@/lib/routes/routes";
import { GridToolbarControls } from "./grid-toolbar-controls";

interface ProjectsGridProps {
  projects: Project[];
  loading: boolean;
  failed: boolean;
  refreshing: boolean;
  onRefresh: () => void;
}

export function ProjectsGrid(props: ProjectsGridProps) {
  const { projects, loading, failed, refreshing, onRefresh } = props;
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const dateTime = useDateTimeFormat();

  const columns = useMemo<GridColDef<Project>[]>(
    () => [
      { field: "name", headerName: t("projects.columns.name"), flex: 1, minWidth: 180 },
      {
        field: "description",
        headerName: t("projects.columns.description"),
        flex: 1.6,
        minWidth: 240,
      },
      {
        field: "active",
        headerName: t("projects.columns.active"),
        type: "boolean",
        width: 120,
        renderCell: ({ value }) => (
          <Chip
            size="small"
            color={value ? "success" : "default"}
            label={value ? t("projects.active") : t("projects.inactive")}
            variant="outlined"
          />
        ),
      },
      {
        field: "size",
        headerName: t("projects.columns.size"),
        type: "number",
        width: 140,
        valueFormatter: (value: number) => formatSize(value, i18n.language),
      },
      {
        field: "createdAt",
        headerName: t("projects.columns.createdAt"),
        type: "dateTime",
        width: 170,
        valueGetter: (value: string) => new Date(value),
        valueFormatter: (value: Date) => dateTime.format(value),
      },
    ],
    [t, i18n.language, dateTime],
  );

  return (
    <>
      {failed && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {t("projects.errors.loadFailed")}
        </Alert>
      )}
      <DataGrid
        rows={projects}
        columns={columns}
        loading={loading || refreshing}
        showToolbar
        slotProps={{ toolbar: { mainControls: <GridToolbarControls onRefresh={onRefresh} /> } }}
        disableRowSelectionOnClick
        onRowClick={({ id }) => router.push(ROUTES.editProject(String(id)))}
        pageSizeOptions={[10, 25, 50, 100]}
        initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
        localeText={
          (i18n.language === "en-US" ? enUS : ptBR).components.MuiDataGrid.defaultProps.localeText
        }
        sx={{ "& .MuiDataGrid-row": { cursor: "pointer" }, minHeight: 320 }}
      />
    </>
  );
}

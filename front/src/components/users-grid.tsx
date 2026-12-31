"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import { enUS, ptBR } from "@mui/x-data-grid/locales";
import Alert from "@mui/material/Alert";
import Chip from "@mui/material/Chip";
import { useTranslation } from "react-i18next";
import type { User } from "@/clients/user-client/user-client";
import { ROUTES } from "@/lib/routes/routes";
import { GridToolbarControls } from "./grid-toolbar-controls";

interface UsersGridProps {
  users: User[];
  loading: boolean;
  failed: boolean;
  refreshing: boolean;
  onRefresh: () => void;
}

// Ordenação, filtros e paginação rodam no navegador sobre a lista completa
export function UsersGrid({ users, loading, failed, refreshing, onRefresh }: UsersGridProps) {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const dateTime = useMemo(
    () => new Intl.DateTimeFormat(i18n.language, { dateStyle: "short", timeStyle: "short" }),
    [i18n.language],
  );

  const columns = useMemo<GridColDef<User>[]>(
    () => [
      { field: "name", headerName: t("users.columns.name"), flex: 1, minWidth: 160 },
      { field: "email", headerName: t("users.columns.email"), flex: 1.4, minWidth: 220 },
      {
        field: "active",
        headerName: t("users.columns.active"),
        type: "boolean",
        width: 120,
        renderCell: ({ value }) => (
          <Chip
            size="small"
            color={value ? "success" : "default"}
            label={value ? t("users.active") : t("users.inactive")}
            variant="outlined"
          />
        ),
      },
      {
        field: "lastLoggedAt",
        headerName: t("users.columns.lastLoggedAt"),
        type: "dateTime",
        width: 170,
        valueGetter: (value: string | null) => (value ? new Date(value) : null),
        valueFormatter: (value: Date | null) => (value ? dateTime.format(value) : t("users.never")),
      },
      {
        field: "createdAt",
        headerName: t("users.columns.createdAt"),
        type: "dateTime",
        width: 170,
        valueGetter: (value: string) => new Date(value),
        valueFormatter: (value: Date) => dateTime.format(value),
      },
      {
        field: "updatedAt",
        headerName: t("users.columns.updatedAt"),
        type: "dateTime",
        width: 170,
        valueGetter: (value: string) => new Date(value),
        valueFormatter: (value: Date) => dateTime.format(value),
      },
    ],
    [t, dateTime],
  );

  return (
    <>
      {failed && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {t("users.errors.loadFailed")}
        </Alert>
      )}
      <DataGrid
        rows={users}
        columns={columns}
        loading={loading || refreshing}
        showToolbar
        slotProps={{ toolbar: { mainControls: <GridToolbarControls onRefresh={onRefresh} /> } }}
        disableRowSelectionOnClick
        onRowClick={({ id }) => router.push(ROUTES.editUser(String(id)))}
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

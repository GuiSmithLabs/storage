"use client";

import RefreshIcon from "@mui/icons-material/Refresh";
import Badge from "@mui/material/Badge";
import Tooltip from "@mui/material/Tooltip";
import {
  ColumnsPanelTrigger,
  FilterPanelTrigger,
  GridColumnIcon,
  GridFilterListIcon,
  ToolbarButton,
} from "@mui/x-data-grid";
import { useTranslation } from "react-i18next";

declare module "@mui/x-data-grid" {
  interface ToolbarPropsOverrides {
    mainControls?: React.ReactNode;
  }
}

// `mainControls` substitui os botões padrão de colunas e filtro da barra da grade, por isso
// os dois são recriados aqui ao lado do botão de atualizar. Exportação e busca seguem as padrão.
export function GridToolbarControls({ onRefresh }: { onRefresh: () => void }) {
  const { t } = useTranslation();

  return (
    <>
      <Tooltip title={t("common.refresh")}>
        <ToolbarButton aria-label={t("common.refresh")} onClick={onRefresh}>
          <RefreshIcon fontSize="small" />
        </ToolbarButton>
      </Tooltip>
      <Tooltip title={t("common.columns")}>
        <ColumnsPanelTrigger render={<ToolbarButton />}>
          <GridColumnIcon fontSize="small" />
        </ColumnsPanelTrigger>
      </Tooltip>
      <Tooltip title={t("common.filters")}>
        <FilterPanelTrigger
          render={(props, state) => (
            <ToolbarButton {...props} color={state.filterCount > 0 ? "primary" : "default"}>
              <Badge badgeContent={state.filterCount} color="primary" variant="dot">
                <GridFilterListIcon fontSize="small" />
              </Badge>
            </ToolbarButton>
          )}
        />
      </Tooltip>
    </>
  );
}

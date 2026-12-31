"use client";

import RefreshIcon from "@mui/icons-material/Refresh";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import { useTranslation } from "react-i18next";

interface RefreshButtonProps {
  onRefresh: () => void;
  loading: boolean;
}

// Botão das tabelas simples (sem barra de ferramentas): busca os dados de novo, sem recarregar a página
export function RefreshButton({ onRefresh, loading }: RefreshButtonProps) {
  const { t } = useTranslation();

  return (
    <Tooltip title={t("common.refresh")}>
      {/* O span mantém o tooltip funcionando com o botão desabilitado */}
      <span>
        <IconButton aria-label={t("common.refresh")} onClick={onRefresh} loading={loading}>
          <RefreshIcon />
        </IconButton>
      </span>
    </Tooltip>
  );
}

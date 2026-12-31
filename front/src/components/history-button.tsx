"use client";

import NextLink from "next/link";
import HistoryIcon from "@mui/icons-material/History";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import type { SxProps } from "@mui/material/styles";
import { useTranslation } from "react-i18next";
import { ROUTES } from "@/lib/routes/routes";

interface HistoryButtonProps {
  type: Parameters<typeof ROUTES.history>[0];
  id: string;
  sx?: SxProps;
}

// O relógio no canto de um registro leva ao histórico dele
export function HistoryButton({ type, id, sx }: HistoryButtonProps) {
  const { t } = useTranslation();

  return (
    <Tooltip title={t("history.view")}>
      <IconButton
        size="small"
        aria-label={t("history.view")}
        component={NextLink}
        href={ROUTES.history(type, id)}
        sx={sx}
      >
        <HistoryIcon fontSize="small" />
      </IconButton>
    </Tooltip>
  );
}

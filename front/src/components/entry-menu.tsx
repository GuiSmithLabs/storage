"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import NextLink from "next/link";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import IconButton from "@mui/material/IconButton";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import { useTranslation } from "react-i18next";

// `icon` é usado onde a mesma ação aparece como botão, fora do menu
export type EntryMenuItem = {
  labelKey: string;
  icon?: ReactNode;
  color?: "primary" | "secondary" | "success" | "warning" | "info" | "error";
} & ({ onClick: () => void; href?: undefined } | { href: string; onClick?: undefined });

export function EntryMenu({ name, items }: { name: string; items: EntryMenuItem[] }) {
  const { t } = useTranslation();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const close = () => setAnchor(null);

  return (
    <>
      <IconButton
        size="small"
        aria-label={t("explorer.actionsFor", { name })}
        onClick={(event) => setAnchor(event.currentTarget)}
      >
        <MoreVertIcon fontSize="small" />
      </IconButton>
      <Menu anchorEl={anchor} open={anchor !== null} onClose={close}>
        {items.map((item) =>
          item.href ? (
            <MenuItem key={item.labelKey} component={NextLink} href={item.href}>
              {t(item.labelKey)}
            </MenuItem>
          ) : (
            <MenuItem
              key={item.labelKey}
              onClick={() => {
                close();
                item.onClick?.();
              }}
            >
              {t(item.labelKey)}
            </MenuItem>
          ),
        )}
      </Menu>
    </>
  );
}

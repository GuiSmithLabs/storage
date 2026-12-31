"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Drawer from "@mui/material/Drawer";
import IconButton from "@mui/material/IconButton";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Typography from "@mui/material/Typography";
import LogoutIcon from "@mui/icons-material/Logout";
import MenuIcon from "@mui/icons-material/Menu";
import FolderOpenIcon from "@mui/icons-material/FolderOpen";
import InsertDriveFileIcon from "@mui/icons-material/InsertDriveFile";
import PeopleIcon from "@mui/icons-material/People";
import { useTranslation } from "react-i18next";
import { StorageLogo } from "@/components/storage-logo";
import { useLogout } from "@/hooks/use-logout/use-logout";
import { useSession } from "@/hooks/use-session/use-session";
import { ROUTES } from "@/lib/routes/routes";
import { Breadcrumbs } from "./breadcrumbs";
import { LanguageSwitch } from "./language-switch";

const SIDEBAR_WIDTH = 232;

const NAV_ITEMS = [
  { href: ROUTES.projects, labelKey: "nav.projects", Icon: FolderOpenIcon },
  { href: ROUTES.browse(), labelKey: "nav.files", Icon: InsertDriveFileIcon },
  { href: ROUTES.users, labelKey: "nav.users", Icon: PeopleIcon },
];

const initialsOf = (name?: string) =>
  (name ?? "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

// Menu lateral fixo a partir de `md`; abaixo disso vira gaveta aberta pelo botão do topo
export function AppShell({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const { user } = useSession();
  const logout = useLogout();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const sidebar = (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100%", p: 2, gap: 2.5 }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, px: 1 }}>
        <StorageLogo color="primary" />
        <Typography variant="h6" component="span" sx={{ fontWeight: 700 }}>
          {t("app.name")}
        </Typography>
        <Box sx={{ ml: "auto" }}>
          <LanguageSwitch />
        </Box>
      </Box>

      <List component="nav" aria-label={t("nav.menu")} disablePadding>
        {NAV_ITEMS.map(({ href, labelKey, Icon }) => (
          <ListItemButton
            key={href}
            component={NextLink}
            href={href}
            selected={pathname.startsWith(href)}
            onClick={() => setMobileOpen(false)}
            sx={{ borderRadius: 2, minHeight: 44, gap: 0.5 }}
          >
            <ListItemIcon sx={{ minWidth: 36, color: "inherit" }}>
              <Icon fontSize="small" />
            </ListItemIcon>
            <ListItemText primary={t(labelKey)} slotProps={{ primary: { sx: { fontSize: 14 } } }} />
          </ListItemButton>
        ))}
      </List>

      <Box sx={{ mt: "auto", display: "flex", alignItems: "center", gap: 1.25, px: 1 }}>
        <Avatar
          sx={{
            width: 32,
            height: 32,
            fontSize: 13,
            fontWeight: 600,
            bgcolor: "primary.main",
            color: "primary.contrastText",
          }}
        >
          {initialsOf(user?.name)}
        </Avatar>
        <Typography variant="body2" noWrap sx={{ flexGrow: 1 }}>
          {user?.name}
        </Typography>
        <IconButton aria-label={t("shell.logout")} onClick={() => void logout()} size="small">
          <LogoutIcon fontSize="small" />
        </IconButton>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: "block", md: "none" },
          "& .MuiDrawer-paper": { width: SIDEBAR_WIDTH },
        }}
      >
        {sidebar}
      </Drawer>
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: "none", md: "block" },
          width: SIDEBAR_WIDTH,
          flexShrink: 0,
          "& .MuiDrawer-paper": { width: SIDEBAR_WIDTH, boxSizing: "border-box" },
        }}
      >
        {sidebar}
      </Drawer>

      <Box component="main" sx={{ flexGrow: 1, minWidth: 0, p: { xs: 2, md: 5 } }}>
        <IconButton
          aria-label={t("shell.openMenu")}
          onClick={() => setMobileOpen(true)}
          sx={{ display: { md: "none" }, mb: 1, ml: -1 }}
        >
          <MenuIcon />
        </IconButton>
        <Breadcrumbs />
        {children}
      </Box>
    </Box>
  );
}

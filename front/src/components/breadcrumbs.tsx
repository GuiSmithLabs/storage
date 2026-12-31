"use client";

import NextLink from "next/link";
import { usePathname } from "next/navigation";
import MuiBreadcrumbs from "@mui/material/Breadcrumbs";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import { useTranslation } from "react-i18next";
import { buildBreadcrumbs } from "@/lib/breadcrumbs";

export function Breadcrumbs() {
  const { t } = useTranslation();
  const crumbs = buildBreadcrumbs(usePathname());

  return (
    <MuiBreadcrumbs aria-label={t("nav.breadcrumbs")} sx={{ mb: 2 }}>
      {crumbs.map((crumb, index) => {
        const label = crumb.labelKey ? t(crumb.labelKey) : crumb.label;
        return index === crumbs.length - 1 ? (
          <Typography key={crumb.href} color="text.primary" aria-current="page">
            {label}
          </Typography>
        ) : (
          <Link
            key={crumb.href}
            component={NextLink}
            href={crumb.href}
            underline="hover"
            color="inherit"
          >
            {label}
          </Link>
        );
      })}
    </MuiBreadcrumbs>
  );
}

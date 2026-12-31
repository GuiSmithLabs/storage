"use client";

import NextLink from "next/link";
import MuiBreadcrumbs from "@mui/material/Breadcrumbs";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import { useTranslation } from "react-i18next";
import type { Crumb } from "@/lib/breadcrumbs/breadcrumbs";

export function CrumbTrail({ crumbs }: { crumbs: Crumb[] }) {
  const { t } = useTranslation();

  if (crumbs.length === 0) return null;
  return (
    <MuiBreadcrumbs aria-label={t("nav.breadcrumbs")} sx={{ mb: 2 }}>
      {crumbs.map((crumb, index) => {
        const label = crumb.labelKey ? t(crumb.labelKey) : crumb.label;
        const last = index === crumbs.length - 1;
        return last || !crumb.href ? (
          <Typography
            key={index}
            color={last ? "text.primary" : "inherit"}
            aria-current={last ? "page" : undefined}
            sx={{ overflowWrap: "anywhere" }}
          >
            {label}
          </Typography>
        ) : (
          <Link
            key={index}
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

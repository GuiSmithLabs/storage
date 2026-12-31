"use client";

import Chip from "@mui/material/Chip";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useTranslation } from "react-i18next";
import type { AuditLog } from "@/clients/audit-client/audit-client";
import { toChangeLines } from "@/lib/audit-changes/audit-changes";
import { DateTimeWithSeconds } from "./date-time-with-seconds";

export function HistoryList({ logs }: { logs: AuditLog[] }) {
  const { t } = useTranslation();

  if (logs.length === 0) {
    return <Typography color="text.secondary">{t("history.empty")}</Typography>;
  }

  return (
    <Stack spacing={1.5} sx={{ maxWidth: 720 }}>
      {logs.map((log) => (
        <Paper key={log.id} sx={{ p: 2 }}>
          <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexWrap: "wrap" }}>
            <Chip size="small" variant="outlined" label={t(`history.actions.${log.action}`)} />
            <Typography variant="body2">
              {t(`history.actors.${log.actorType}`, { name: log.actorName })}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ ml: "auto" }}>
              <DateTimeWithSeconds value={new Date(log.createdAt)} />
            </Typography>
          </Stack>
          {toChangeLines(log.changes, (value) =>
            t(`history.values.${value}`, { defaultValue: value }),
          ).map(({ field, from, to }) => (
            <Typography key={field} variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              {t(`history.fields.${field}`, { defaultValue: field })}
              {field === "password" ? "" : `: ${from} → ${to}`}
            </Typography>
          ))}
        </Paper>
      ))}
    </Stack>
  );
}

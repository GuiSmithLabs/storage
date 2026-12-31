"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Alert from "@mui/material/Alert";
import CircularProgress from "@mui/material/CircularProgress";
import Pagination from "@mui/material/Pagination";
import Typography from "@mui/material/Typography";
import { useTranslation } from "react-i18next";
import { HistoryList } from "@/components/history-list";
import { useHistory } from "@/hooks/use-history/use-history";
import { HISTORY_TYPES } from "@/lib/routes/routes";

// A rota é estática: o registro vem por query string (/history/?type=user&id=...)
function History() {
  const { t } = useTranslation();
  const params = useSearchParams();
  const [page, setPage] = useState(1);
  const type = params.get("type");
  const id = params.get("id");
  const { data, state } = useHistory(type, id, page);
  const known = type && Object.hasOwn(HISTORY_TYPES, type) ? HISTORY_TYPES[type] : undefined;

  if (state === "loading") return <CircularProgress aria-label={t("common.loading")} />;
  if (!data) return <Alert severity="error">{t("history.loadFailed")}</Alert>;

  // Nem todo registro tem nome; quando tem, ajuda a reconhecer
  const name = data.data.find((log) => log.entityId === id)?.entityName;

  return (
    <>
      <Typography variant="h4" component="h1">
        {t("history.title")}: {known ? t(known.labelKey) : type}
      </Typography>
      {/* O ID identifica qualquer registro, inclusive os que não têm nome */}
      <Typography color="text.secondary" sx={{ mb: 3, overflowWrap: "anywhere" }}>
        {name ? `${name} · ` : ""}ID {id}
      </Typography>
      <HistoryList logs={data.data} showEntity={type === "project"} />
      {data.meta.lastPage > 1 && (
        <Pagination
          sx={{ mt: 2 }}
          count={data.meta.lastPage}
          page={page}
          onChange={(_, value) => setPage(value)}
        />
      )}
    </>
  );
}

export default function HistoryPage() {
  return (
    <Suspense>
      <History />
    </Suspense>
  );
}

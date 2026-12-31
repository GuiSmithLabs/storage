"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Alert from "@mui/material/Alert";
import CircularProgress from "@mui/material/CircularProgress";
import Pagination from "@mui/material/Pagination";
import Typography from "@mui/material/Typography";
import { useTranslation } from "react-i18next";
import { HistoryList } from "@/components/history-list";
import { useHistory } from "@/hooks/use-history";

// A rota é estática: o registro vem por query string (/history/?type=user&id=...)
function History() {
  const { t } = useTranslation();
  const params = useSearchParams();
  const [page, setPage] = useState(1);
  const { data, state } = useHistory(params.get("type"), params.get("id"), page);

  if (state === "loading") return <CircularProgress aria-label={t("common.loading")} />;
  if (!data) return <Alert severity="error">{t("history.loadFailed")}</Alert>;

  return (
    <>
      <Typography variant="h4" component="h1" gutterBottom>
        {t("history.title")}
        {data.data[0] ? `: ${data.data[0].entityName}` : ""}
      </Typography>
      <HistoryList logs={data.data} />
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

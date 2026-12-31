"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Alert from "@mui/material/Alert";
import CircularProgress from "@mui/material/CircularProgress";
import Typography from "@mui/material/Typography";
import { useTranslation } from "react-i18next";
import { UserForm } from "@/components/user-form";
import { useUser } from "@/hooks/use-user/use-user";

// A rota é estática: o id vem por query string (/users/edit/?id=...)
function EditUser() {
  const { t } = useTranslation();
  const { user, state } = useUser(useSearchParams().get("id"));

  if (state === "loading") return <CircularProgress aria-label={t("common.loading")} />;
  if (state !== "ready" || !user) {
    return (
      <Alert severity="error">
        {t(state === "notFound" ? "users.errors.notFound" : "users.errors.loadFailed")}
      </Alert>
    );
  }
  return (
    <>
      <Typography variant="h4" component="h1" gutterBottom>
        {t("users.editTitle")}
      </Typography>
      <UserForm user={user} />
    </>
  );
}

export default function EditUserPage() {
  return (
    <Suspense>
      <EditUser />
    </Suspense>
  );
}

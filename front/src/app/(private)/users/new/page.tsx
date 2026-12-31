"use client";

import Typography from "@mui/material/Typography";
import { useTranslation } from "react-i18next";
import { UserForm } from "@/components/user-form";

export default function NewUserPage() {
  const { t } = useTranslation();

  return (
    <>
      <Typography variant="h4" component="h1" gutterBottom>
        {t("users.newTitle")}
      </Typography>
      <UserForm />
    </>
  );
}

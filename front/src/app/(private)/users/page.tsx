"use client";

import NextLink from "next/link";
import AddIcon from "@mui/icons-material/Add";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { useTranslation } from "react-i18next";
import { UsersGrid } from "@/components/users-grid";
import { useUsers } from "@/hooks/use-users/use-users";
import { ROUTES } from "@/lib/routes/routes";

export default function UsersPage() {
  const { t } = useTranslation();
  const { users, loading, failed, refreshing, reload } = useUsers();

  return (
    <>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 2,
          flexWrap: "wrap",
          mb: 3,
        }}
      >
        <Typography variant="h4" component="h1">
          {t("users.title")}
        </Typography>
        <Button
          component={NextLink}
          href={ROUTES.newUser}
          variant="contained"
          startIcon={<AddIcon />}
        >
          {t("users.new")}
        </Button>
      </Box>
      <UsersGrid
        users={users}
        loading={loading}
        failed={failed}
        refreshing={refreshing}
        onRefresh={reload}
      />
    </>
  );
}

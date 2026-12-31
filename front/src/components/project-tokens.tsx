"use client";

import { useState } from "react";
import NextLink from "next/link";
import AddIcon from "@mui/icons-material/Add";
import BlockIcon from "@mui/icons-material/Block";
import EditIcon from "@mui/icons-material/Edit";
import HistoryIcon from "@mui/icons-material/History";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import Paper from "@mui/material/Paper";
import Switch from "@mui/material/Switch";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { useTranslation } from "react-i18next";
import type { Token } from "@/clients/token-client/token-client";
import { useDateTimeFormat } from "@/hooks/use-date-time-format/use-date-time-format";
import { useProjectTokens } from "@/hooks/use-project-tokens/use-project-tokens";
import { ROUTES } from "@/lib/routes/routes";
import { ConfirmDialog } from "./confirm-dialog";
import { CreatedTokenDialog } from "./created-token-dialog";
import { RefreshButton } from "./refresh-button";
import { TokenNameDialog } from "./token-name-dialog";

export function ProjectTokens({ projectId }: { projectId: string }) {
  const { t } = useTranslation();
  const dateTime = useDateTimeFormat();
  const tokens = useProjectTokens(projectId);
  const [creating, setCreating] = useState(false);
  const [toRename, setToRename] = useState<Token | null>(null);
  const [toRevoke, setToRevoke] = useState<Token | null>(null);

  return (
    <Paper sx={{ p: { xs: 2, sm: 3 }, mt: 3, maxWidth: 720 }}>
      <Box
        sx={{ display: "flex", justifyContent: "space-between", gap: 2, flexWrap: "wrap", mb: 1 }}
      >
        <Typography variant="h6" component="h2">
          {t("tokens.title")}
        </Typography>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <RefreshButton onRefresh={tokens.refresh} loading={tokens.loading || tokens.refreshing} />
          <Button
            variant="contained"
            size="small"
            startIcon={<AddIcon />}
            onClick={() => setCreating(true)}
            disabled={tokens.busy}
          >
            {t("tokens.generate")}
          </Button>
        </Box>
      </Box>
      <Typography color="text.secondary" sx={{ mb: 2 }}>
        {t("tokens.description")}
      </Typography>
      {(tokens.failed || tokens.actionFailed) && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {t(tokens.failed ? "tokens.loadFailed" : "tokens.actionFailed")}
        </Alert>
      )}
      {!tokens.loading && !tokens.failed && tokens.tokens.length === 0 ? (
        <Typography color="text.secondary">{t("tokens.empty")}</Typography>
      ) : (
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>{t("tokens.columns.active")}</TableCell>
                <TableCell>{t("tokens.name")}</TableCell>
                <TableCell>{t("tokens.columns.createdAt")}</TableCell>
                <TableCell>{t("tokens.columns.lastUsedAt")}</TableCell>
                <TableCell align="right">{t("tokens.columns.actions")}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {tokens.tokens.map((token) => (
                <TableRow key={token.id}>
                  <TableCell>
                    {token.revokedAt ? (
                      <Chip size="small" variant="outlined" label={t("tokens.revoked")} />
                    ) : (
                      <Switch
                        size="small"
                        checked={token.active}
                        disabled={tokens.busy}
                        onChange={() => void tokens.toggle(token)}
                        slotProps={{ input: { "aria-label": t("tokens.columns.active") } }}
                      />
                    )}
                  </TableCell>
                  <TableCell sx={{ minWidth: 140, wordBreak: "break-word" }}>
                    {token.name}
                  </TableCell>
                  <TableCell>{dateTime.format(new Date(token.createdAt))}</TableCell>
                  <TableCell>
                    {token.lastUsedAt
                      ? dateTime.format(new Date(token.lastUsedAt))
                      : t("tokens.never")}
                  </TableCell>
                  <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                    <Tooltip title={t("history.view")}>
                      <IconButton
                        size="small"
                        aria-label={t("history.view")}
                        component={NextLink}
                        href={ROUTES.history("token", token.id)}
                      >
                        <HistoryIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    {!token.revokedAt && (
                      <>
                        <Tooltip title={t("tokens.rename")}>
                          <IconButton
                            size="small"
                            aria-label={t("tokens.rename")}
                            disabled={tokens.busy}
                            onClick={() => setToRename(token)}
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title={t("tokens.revoke")}>
                          <IconButton
                            size="small"
                            aria-label={t("tokens.revoke")}
                            disabled={tokens.busy}
                            onClick={() => setToRevoke(token)}
                          >
                            <BlockIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {creating && (
        <TokenNameDialog
          title={t("tokens.generate")}
          onSubmit={(name) => void tokens.create(name)}
          onClose={() => setCreating(false)}
        />
      )}
      {toRename && (
        <TokenNameDialog
          title={t("tokens.rename")}
          initialName={toRename.name}
          onSubmit={(name) => void tokens.rename(toRename, name)}
          onClose={() => setToRename(null)}
        />
      )}
      {tokens.created && (
        <CreatedTokenDialog value={tokens.created.token} onClose={tokens.dismissCreated} />
      )}
      <ConfirmDialog
        open={toRevoke !== null}
        title={t("tokens.confirmRevokeTitle")}
        message={t("tokens.confirmRevokeMessage")}
        confirmLabel={t("tokens.revoke")}
        busy={tokens.busy}
        onConfirm={() => {
          if (toRevoke) void tokens.revoke(toRevoke).then(() => setToRevoke(null));
        }}
        onClose={() => setToRevoke(null)}
      />
    </Paper>
  );
}

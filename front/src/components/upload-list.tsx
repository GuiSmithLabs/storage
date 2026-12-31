"use client";

import CloseIcon from "@mui/icons-material/Close";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import LinearProgress from "@mui/material/LinearProgress";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useTranslation } from "react-i18next";
import type { Upload } from "@/hooks/use-uploads/use-uploads";

export function UploadList(props: { uploads: Upload[]; onDismiss: (key: number) => void }) {
  const { uploads, onDismiss } = props;
  const { t } = useTranslation();

  if (uploads.length === 0) return null;
  return (
    <Paper sx={{ p: 2, mb: 2 }}>
      <Stack spacing={1.5}>
        {uploads.map((upload) => (
          <Box key={upload.key}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Typography variant="body2" sx={{ flexGrow: 1, overflowWrap: "anywhere" }}>
                {upload.name}
              </Typography>
              {upload.errorKey && (
                <IconButton
                  size="small"
                  aria-label={t("common.close")}
                  onClick={() => onDismiss(upload.key)}
                >
                  <CloseIcon fontSize="small" />
                </IconButton>
              )}
            </Box>
            {upload.errorKey ? (
              <Typography variant="body2" color="error">
                {t(upload.errorKey)}
              </Typography>
            ) : (
              <LinearProgress
                variant="determinate"
                value={upload.progress}
                aria-label={t("explorer.uploading", { name: upload.name })}
              />
            )}
          </Box>
        ))}
      </Stack>
    </Paper>
  );
}

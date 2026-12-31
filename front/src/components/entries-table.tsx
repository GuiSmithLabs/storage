"use client";

import NextLink from "next/link";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import DescriptionIcon from "@mui/icons-material/Description";
import FolderIcon from "@mui/icons-material/Folder";
import ImageIcon from "@mui/icons-material/Image";
import IconButton from "@mui/material/IconButton";
import Link from "@mui/material/Link";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Tooltip from "@mui/material/Tooltip";
import { useTranslation } from "react-i18next";
import type { FileEntry } from "@/clients/file-client/file-client";
import type { Folder } from "@/clients/folder-client/folder-client";
import { useDateTimeFormat } from "@/hooks/use-date-time-format/use-date-time-format";
import { formatSize } from "@/lib/format-size/format-size";
import { ROUTES } from "@/lib/routes/routes";
import { EntryMenu } from "./entry-menu";

interface EntriesTableProps {
  folders: Folder[];
  files: FileEntry[];
  onRenameFolder: (folder: Folder) => void;
  onMoveFolder: (folder: Folder) => void;
  onDeleteFolder: (folder: Folder) => void;
  onOpenFile: (file: FileEntry) => void;
  onCopyLink: (file: FileEntry) => void;
  onRenameFile: (file: FileEntry) => void;
  onMoveFile: (file: FileEntry) => void;
  onDeleteFile: (file: FileEntry) => void;
}

// Só o essencial no celular: nome e ações
const wideOnly = { display: { xs: "none", sm: "table-cell" }, whiteSpace: "nowrap" };
const nameLink = { display: "flex", alignItems: "center", gap: 1.5, textAlign: "left" };

export function EntriesTable(props: EntriesTableProps) {
  const { folders, files } = props;
  const { t, i18n } = useTranslation();
  const dateTime = useDateTimeFormat();

  return (
    <TableContainer>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>{t("explorer.columns.name")}</TableCell>
            <TableCell sx={wideOnly}>{t("explorer.columns.size")}</TableCell>
            <TableCell sx={wideOnly}>{t("explorer.columns.updatedAt")}</TableCell>
            <TableCell align="right">{t("explorer.columns.actions")}</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {folders.map((folder) => (
            <TableRow key={folder.id} hover>
              <TableCell sx={{ wordBreak: "break-word" }}>
                <Link
                  component={NextLink}
                  href={ROUTES.browse(folder.projectId, folder.id)}
                  underline="hover"
                  color="inherit"
                  sx={nameLink}
                >
                  <FolderIcon color="primary" fontSize="small" />
                  {folder.name}
                </Link>
              </TableCell>
              <TableCell sx={wideOnly}>-</TableCell>
              <TableCell sx={wideOnly}>{dateTime.format(new Date(folder.updatedAt))}</TableCell>
              <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                <EntryMenu
                  name={folder.name}
                  items={[
                    { labelKey: "explorer.rename", onClick: () => props.onRenameFolder(folder) },
                    { labelKey: "explorer.move", onClick: () => props.onMoveFolder(folder) },
                    { labelKey: "history.view", href: ROUTES.history("folder", folder.id) },
                    { labelKey: "explorer.delete", onClick: () => props.onDeleteFolder(folder) },
                  ]}
                />
              </TableCell>
            </TableRow>
          ))}
          {files.map((file) => (
            <TableRow key={file.id} hover>
              <TableCell sx={{ wordBreak: "break-word" }}>
                <Link
                  component="button"
                  type="button"
                  // Um clique abre: imagem na própria tela, o resto no link público
                  onClick={() => props.onOpenFile(file)}
                  underline="hover"
                  color="inherit"
                  sx={nameLink}
                >
                  {file.mimeType.startsWith("image/") ? (
                    <ImageIcon fontSize="small" />
                  ) : (
                    <DescriptionIcon fontSize="small" />
                  )}
                  {file.name}
                </Link>
              </TableCell>
              <TableCell sx={wideOnly}>{formatSize(file.size, i18n.language)}</TableCell>
              <TableCell sx={wideOnly}>{dateTime.format(new Date(file.updatedAt))}</TableCell>
              <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                <Tooltip title={t("explorer.copyLink")}>
                  <IconButton
                    size="small"
                    aria-label={t("explorer.copyLink")}
                    onClick={() => props.onCopyLink(file)}
                  >
                    <ContentCopyIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <EntryMenu
                  name={file.name}
                  items={[
                    {
                      labelKey: "explorer.download",
                      // O servidor responde como anexo: a aba nova se fecha sozinha e a tela não muda
                      onClick: () => window.open(`${file.url}?download=1`, "_blank", "noopener"),
                    },
                    { labelKey: "explorer.rename", onClick: () => props.onRenameFile(file) },
                    { labelKey: "explorer.move", onClick: () => props.onMoveFile(file) },
                    { labelKey: "history.view", href: ROUTES.history("file", file.id) },
                    { labelKey: "explorer.delete", onClick: () => props.onDeleteFile(file) },
                  ]}
                />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

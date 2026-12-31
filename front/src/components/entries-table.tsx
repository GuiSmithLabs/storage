"use client";

import NextLink from "next/link";
import { useRouter } from "next/navigation";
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
import { EntryMenu, type EntryMenuItem } from "./entry-menu";

interface EntriesTableProps {
  folders: Folder[];
  files: FileEntry[];
  onRenameFolder: (folder: Folder) => void;
  onMoveFolder: (folder: Folder) => void;
  onDeleteFolder: (folder: Folder) => void;
  onOpenFile: (file: FileEntry) => void;
  fileActions: (file: FileEntry) => EntryMenuItem[];
}

// Só o essencial no celular: nome e ações
const wideOnly = { display: { xs: "none", sm: "table-cell" }, whiteSpace: "nowrap" };
const nameLink = { display: "flex", alignItems: "center", gap: 1.5, textAlign: "left" };

export function EntriesTable(props: EntriesTableProps) {
  const { folders, files } = props;
  const { t, i18n } = useTranslation();
  const dateTime = useDateTimeFormat();
  const router = useRouter();

  return (
    <TableContainer>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>{t("explorer.columns.name")}</TableCell>
            <TableCell sx={wideOnly}>{t("explorer.columns.size")}</TableCell>
            <TableCell sx={wideOnly}>{t("explorer.columns.createdAt")}</TableCell>
            <TableCell sx={wideOnly}>{t("explorer.columns.updatedAt")}</TableCell>
            <TableCell align="right">{t("explorer.columns.actions")}</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {folders.map((folder) => (
            <TableRow
              key={folder.id}
              hover
              onClick={() => router.push(ROUTES.browse(folder.projectId, folder.id))}
              sx={{ cursor: "pointer" }}
            >
              <TableCell sx={{ wordBreak: "break-word" }}>
                <Link
                  component={NextLink}
                  href={ROUTES.browse(folder.projectId, folder.id)}
                  underline="hover"
                  color="inherit"
                  sx={nameLink}
                  // O link navega sozinho (e permite abrir em outra aba), sem o clique da linha
                  onClick={(event) => event.stopPropagation()}
                >
                  <FolderIcon color="primary" fontSize="small" />
                  {folder.name}
                </Link>
              </TableCell>
              <TableCell sx={wideOnly}>-</TableCell>
              <TableCell sx={wideOnly}>{dateTime.format(new Date(folder.createdAt))}</TableCell>
              <TableCell sx={wideOnly}>{dateTime.format(new Date(folder.updatedAt))}</TableCell>
              <TableCell
                align="right"
                sx={{ whiteSpace: "nowrap", cursor: "default" }}
                // O menu e seus itens agem sozinhos, sem abrir a pasta
                onClick={(event) => event.stopPropagation()}
              >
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
            // A linha toda abre o arquivo; pelo teclado, o botão do nome faz o mesmo clique
            <TableRow
              key={file.id}
              hover
              onClick={() => props.onOpenFile(file)}
              sx={{ cursor: "pointer" }}
            >
              <TableCell sx={{ wordBreak: "break-word" }}>
                <Link
                  component="button"
                  type="button"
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
              <TableCell sx={wideOnly}>{dateTime.format(new Date(file.createdAt))}</TableCell>
              <TableCell sx={wideOnly}>{dateTime.format(new Date(file.updatedAt))}</TableCell>
              <TableCell
                align="right"
                sx={{ whiteSpace: "nowrap", cursor: "default" }}
                // Os ícones agem sozinhos, sem abrir o arquivo
                onClick={(event) => event.stopPropagation()}
              >
                {props.fileActions(file).map((action) => (
                  <Tooltip key={action.labelKey} title={t(action.labelKey)}>
                    <IconButton
                      size="small"
                      color={action.color}
                      aria-label={t("explorer.actionOn", {
                        action: t(action.labelKey),
                        name: file.name,
                      })}
                      onClick={action.onClick}
                    >
                      {action.icon}
                    </IconButton>
                  </Tooltip>
                ))}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

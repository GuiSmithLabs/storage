"use client";

import { useEffect, useRef, useState } from "react";
import type { DragEvent } from "react";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import CreateNewFolderIcon from "@mui/icons-material/CreateNewFolder";
import DeleteIcon from "@mui/icons-material/Delete";
import DownloadIcon from "@mui/icons-material/Download";
import DriveFileMoveIcon from "@mui/icons-material/DriveFileMove";
import EditIcon from "@mui/icons-material/Edit";
import HistoryIcon from "@mui/icons-material/History";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Paper from "@mui/material/Paper";
import Snackbar from "@mui/material/Snackbar";
import Typography from "@mui/material/Typography";
import { useTranslation } from "react-i18next";
import { fileClient, type FileEntry } from "@/clients/file-client/file-client";
import { folderClient, type Folder } from "@/clients/folder-client/folder-client";
import type { Project } from "@/clients/project-client/project-client";
import { useExplorerActions } from "@/hooks/use-explorer-actions/use-explorer-actions";
import { useFolderContent } from "@/hooks/use-folder-content/use-folder-content";
import type { useUploads } from "@/hooks/use-uploads/use-uploads";
import { formatSize } from "@/lib/format-size/format-size";
import { ROUTES } from "@/lib/routes/routes";
import { ConfirmDialog } from "./confirm-dialog";
import { EntriesTable } from "./entries-table";
import type { EntryMenuItem } from "./entry-menu";
import { FileDialog } from "./file-dialog";
import { MoveDialog } from "./move-dialog";
import { NameDialog } from "./name-dialog";
import { RefreshButton } from "./refresh-button";
import { UploadList } from "./upload-list";

// Pasta ou arquivo sobre o qual um diálogo está aberto
type Target = { kind: "folder"; entry: Folder } | { kind: "file"; entry: FileEntry };

interface ExplorerProps {
  project: Project;
  folder: { id: string; name: string } | null;
  uploads: ReturnType<typeof useUploads>;
}

export function Explorer({ project, folder, uploads }: ExplorerProps) {
  const { t, i18n } = useTranslation();
  const folderId = folder?.id ?? null;
  const content = useFolderContent(project.id, folderId);
  const actions = useExplorerActions(content.reload);
  const picker = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [creating, setCreating] = useState(false);
  const [renaming, setRenaming] = useState<Target | null>(null);
  const [moving, setMoving] = useState<Target | null>(null);
  const [deleting, setDeleting] = useState<Target | null>(null);
  const [viewingId, setViewingId] = useState<string | null>(null);
  // `keep` segura o aviso na tela quando ele traz o link para copiar à mão
  const [notice, setNotice] = useState<{ text: string; keep?: boolean } | null>(null);

  const { subscribe } = uploads;
  useEffect(() => subscribe(content.reload), [subscribe, content.reload]);

  // Soltar um arquivo fora da área faria o navegador abri-lo e sair do painel
  useEffect(() => {
    const ignore = (event: Event) => event.preventDefault();
    window.addEventListener("dragover", ignore);
    window.addEventListener("drop", ignore);
    return () => {
      window.removeEventListener("dragover", ignore);
      window.removeEventListener("drop", ignore);
    };
  }, []);

  const send = (list: FileList | null) => {
    if (list?.length) uploads.add(project.id, folderId, [...list]);
  };
  const carriesFiles = (event: DragEvent) => event.dataTransfer.types.includes("Files");

  const rename = ({ kind, entry }: Target, name: string) =>
    void actions.run("rename", () =>
      kind === "folder"
        ? folderClient.update(entry.id, { name })
        : fileClient.update(entry.id, { name }),
    );
  const move = ({ kind, entry }: Target, destination: string | null) =>
    void actions.run("move", () =>
      kind === "folder"
        ? folderClient.update(entry.id, { parentId: destination })
        : fileClient.update(entry.id, { folderId: destination }),
    );
  const remove = ({ kind, entry }: Target) =>
    void actions
      .run("delete", () =>
        kind === "folder" ? folderClient.remove(entry.id) : fileClient.remove(entry.id),
      )
      .then(() => setDeleting(null));

  const copyLink = (file: FileEntry) => {
    // Fora de HTTPS o navegador não expõe a área de transferência
    const copied = navigator.clipboard?.writeText(file.url) ?? Promise.reject(new Error());
    copied.then(
      () => setNotice({ text: t("explorer.linkCopied") }),
      () => setNotice({ text: file.url, keep: true }),
    );
  };

  // Lido da listagem: renomear atualiza a tela do arquivo, mover ou excluir a fecha
  const viewing = content.files.find((file) => file.id === viewingId);

  const downloadAction = (file: FileEntry): EntryMenuItem => ({
    labelKey: "explorer.download",
    color: "success",
    icon: <DownloadIcon />,
    // O servidor responde como anexo: a aba nova se fecha sozinha e a tela não muda
    onClick: () => window.open(`${file.url}?download=1`, "_blank", "noopener"),
  });
  const copyAction = (file: FileEntry): EntryMenuItem => ({
    labelKey: "explorer.copyLink",
    color: "info",
    icon: <ContentCopyIcon />,
    onClick: () => copyLink(file),
  });
  // Renomear, mover, histórico e excluir valem para pasta e arquivo
  const renameAction = (target: Target): EntryMenuItem => ({
    labelKey: "explorer.rename",
    color: "warning",
    icon: <EditIcon />,
    onClick: () => setRenaming(target),
  });
  const moveAction = (target: Target): EntryMenuItem => ({
    labelKey: "explorer.move",
    color: "secondary",
    icon: <DriveFileMoveIcon />,
    onClick: () => setMoving(target),
  });
  const historyAction = ({ kind, entry }: Target): EntryMenuItem => ({
    labelKey: "history.view",
    color: "info",
    icon: <HistoryIcon />,
    href: ROUTES.history(kind, entry.id),
  });
  const deleteAction = (target: Target): EntryMenuItem => ({
    labelKey: "explorer.delete",
    color: "error",
    icon: <DeleteIcon />,
    onClick: () => setDeleting(target),
  });
  const editActions = (target: Target) => [
    renameAction(target),
    moveAction(target),
    historyAction(target),
  ];

  const folderActions = (folder: Folder): EntryMenuItem[] => {
    const target: Target = { kind: "folder", entry: folder };
    return [...editActions(target), deleteAction(target)];
  };
  // Na linha do arquivo: o mais usado vira botão e o resto fica nos três pontinhos
  const fileButtons = (file: FileEntry): EntryMenuItem[] => [
    copyAction(file),
    downloadAction(file),
    deleteAction({ kind: "file", entry: file }),
  ];
  const fileMenu = (file: FileEntry) => editActions({ kind: "file", entry: file });
  const dialogActions = (file: FileEntry): EntryMenuItem[] => [
    copyAction(file),
    downloadAction(file),
    ...editActions({ kind: "file", entry: file }),
    deleteAction({ kind: "file", entry: file }),
  ];

  const empty = content.folders.length === 0 && content.files.length === 0;
  // A listagem traz tudo deste lugar, então a soma dela é o total e acompanha cada mudança
  const totalSize = [...content.folders, ...content.files].reduce(
    (sum, item) => sum + item.size,
    0,
  );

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
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h4" component="h1" sx={{ overflowWrap: "anywhere" }}>
            {folder?.name ?? project.name}
          </Typography>
          {!content.loading && !content.failed && (
            <Typography variant="body2" color="text.secondary">
              {t("explorer.totalSize", { size: formatSize(totalSize, i18n.language) })}
            </Typography>
          )}
        </Box>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
          <RefreshButton onRefresh={content.reload} loading={content.refreshing} />
          <Button startIcon={<CreateNewFolderIcon />} onClick={() => setCreating(true)}>
            {t("explorer.newFolder")}
          </Button>
          <Button
            variant="contained"
            startIcon={<UploadFileIcon />}
            onClick={() => picker.current?.click()}
          >
            {t("explorer.upload")}
          </Button>
          <input
            ref={picker}
            type="file"
            multiple
            hidden
            data-testid="file-picker"
            onChange={(event) => {
              send(event.target.files);
              // Permite escolher o mesmo arquivo de novo
              event.target.value = "";
            }}
          />
        </Box>
      </Box>

      {!project.active && (
        <Alert severity="info" sx={{ mb: 2 }}>
          {t("explorer.inactiveProject")}
        </Alert>
      )}
      {actions.errorKey && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={actions.dismissError}>
          {t(actions.errorKey)}
        </Alert>
      )}
      {content.failed && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {t("explorer.errors.loadFailed")}
        </Alert>
      )}
      <UploadList uploads={uploads.uploads} onDismiss={uploads.dismiss} />

      <Paper
        onDragOver={(event) => {
          if (!carriesFiles(event)) return;
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node)) setDragging(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          send(event.dataTransfer.files);
        }}
        sx={{
          p: { xs: 1, sm: 2 },
          minHeight: 240,
          outline: dragging ? "2px dashed" : "2px dashed transparent",
          outlineColor: dragging ? "primary.main" : "transparent",
        }}
      >
        {content.loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
            <CircularProgress aria-label={t("common.loading")} />
          </Box>
        ) : empty ? (
          <Typography color="text.secondary" sx={{ textAlign: "center", p: 4 }}>
            {t("explorer.empty")}
          </Typography>
        ) : (
          <EntriesTable
            folders={content.folders}
            files={content.files}
            folderActions={folderActions}
            fileButtons={fileButtons}
            fileMenu={fileMenu}
            onOpenFile={(file) => {
              // Um erro antigo da listagem não deve reaparecer dentro do arquivo
              actions.dismissError();
              setViewingId(file.id);
            }}
          />
        )}
      </Paper>
      {creating && (
        <NameDialog
          title={t("explorer.newFolder")}
          maxLength={255}
          onSubmit={(name) =>
            void actions.run("create", () => folderClient.create(project.id, folderId, name))
          }
          onClose={() => setCreating(false)}
        />
      )}
      {renaming && (
        <NameDialog
          title={t("explorer.rename")}
          maxLength={255}
          initialName={renaming.entry.name}
          onSubmit={(name) => rename(renaming, name)}
          onClose={() => setRenaming(null)}
        />
      )}
      {moving && (
        <MoveDialog
          project={project}
          entry={{ id: moving.entry.id, name: moving.entry.name, parentId: folderId }}
          onMove={(destination) => move(moving, destination)}
          onClose={() => setMoving(null)}
        />
      )}
      {viewing && (
        <FileDialog
          name={viewing.name}
          url={viewing.url}
          mimeType={viewing.mimeType}
          actions={dialogActions(viewing)}
          errorKey={actions.errorKey}
          onClose={() => setViewingId(null)}
        />
      )}
      <ConfirmDialog
        open={deleting !== null}
        title={t("explorer.confirmDeleteTitle", { name: deleting?.entry.name })}
        message={t(
          deleting?.kind === "folder"
            ? "explorer.confirmDeleteFolder"
            : "explorer.confirmDeleteFile",
        )}
        confirmLabel={t("explorer.delete")}
        busy={actions.busy}
        onConfirm={() => deleting && remove(deleting)}
        onClose={() => setDeleting(null)}
      />
      {/* O aviso padrão do Snackbar é claro e destoa do tema escuro */}
      <Snackbar
        open={notice !== null}
        autoHideDuration={notice?.keep ? null : 6000}
        onClose={(_, reason) => reason !== "clickaway" && setNotice(null)}
      >
        <Alert severity="info" sx={{ wordBreak: "break-all" }} onClose={() => setNotice(null)}>
          {notice?.text}
        </Alert>
      </Snackbar>
    </>
  );
}

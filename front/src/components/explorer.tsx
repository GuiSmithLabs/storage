"use client";

import { useEffect, useRef, useState } from "react";
import type { DragEvent } from "react";
import NextLink from "next/link";
import CreateNewFolderIcon from "@mui/icons-material/CreateNewFolder";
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
import { isViewableImage } from "@/lib/viewable-image/viewable-image";
import { ROUTES } from "@/lib/routes/routes";
import { ConfirmDialog } from "./confirm-dialog";
import { EntriesTable } from "./entries-table";
import { ImageDialog } from "./image-dialog";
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
  const { t } = useTranslation();
  const folderId = folder?.id ?? null;
  const content = useFolderContent(project.id, folderId);
  const actions = useExplorerActions(content.reload);
  const picker = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [creating, setCreating] = useState(false);
  const [renaming, setRenaming] = useState<Target | null>(null);
  const [moving, setMoving] = useState<Target | null>(null);
  const [deleting, setDeleting] = useState<Target | null>(null);
  const [viewing, setViewing] = useState<FileEntry | null>(null);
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

  const empty = content.folders.length === 0 && content.files.length === 0;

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
        <Typography variant="h4" component="h1" sx={{ overflowWrap: "anywhere" }}>
          {folder?.name ?? project.name}
        </Typography>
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
            onRenameFolder={(entry) => setRenaming({ kind: "folder", entry })}
            onMoveFolder={(entry) => setMoving({ kind: "folder", entry })}
            onDeleteFolder={(entry) => setDeleting({ kind: "folder", entry })}
            onRenameFile={(entry) => setRenaming({ kind: "file", entry })}
            onMoveFile={(entry) => setMoving({ kind: "file", entry })}
            onDeleteFile={(entry) => setDeleting({ kind: "file", entry })}
            onCopyLink={copyLink}
            onOpenFile={(file) =>
              isViewableImage(file.mimeType)
                ? setViewing(file)
                : window.open(file.url, "_blank", "noopener")
            }
          />
        )}
      </Paper>
      <Box sx={{ mt: 2 }}>
        <Button
          component={NextLink}
          href={
            folder ? ROUTES.history("folder", folder.id) : ROUTES.history("project", project.id)
          }
        >
          {t("history.view")}
        </Button>
      </Box>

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
        <ImageDialog name={viewing.name} url={viewing.url} onClose={() => setViewing(null)} />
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

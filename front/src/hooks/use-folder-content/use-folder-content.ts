"use client";

import { useCallback } from "react";
import { fileClient } from "@/clients/file-client/file-client";
import { folderClient } from "@/clients/folder-client/folder-client";
import { useList } from "@/hooks/use-list/use-list";

// Pastas e arquivos de um lugar. `projectId` nulo = nada a carregar
export function useFolderContent(projectId: string | null, folderId: string | null) {
  const loadFolders = useCallback(
    () => folderClient.listAll(projectId!, folderId),
    [projectId, folderId],
  );
  const loadFiles = useCallback(
    () => fileClient.listAll(projectId!, folderId),
    [projectId, folderId],
  );
  const folders = useList(projectId ? loadFolders : null);
  const files = useList(projectId ? loadFiles : null);

  const reloadFolders = folders.reload;
  const reloadFiles = files.reload;
  const reload = useCallback(() => {
    reloadFolders();
    reloadFiles();
  }, [reloadFolders, reloadFiles]);

  return {
    folders: folders.items,
    files: files.items,
    loading: folders.loading || files.loading,
    refreshing: folders.refreshing || files.refreshing,
    failed: folders.failed || files.failed,
    reload,
  };
}

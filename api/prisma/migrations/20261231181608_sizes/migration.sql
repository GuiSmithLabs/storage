-- AlterTable
ALTER TABLE "folders" ADD COLUMN     "size" BIGINT NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "projects" ADD COLUMN     "size" BIGINT NOT NULL DEFAULT 0;

-- Cálculo inicial dos arquivos que já existem
-- Refaz do zero os totais de tamanho das pastas e das aplicações, a partir dos arquivos
WITH RECURSIVE tree AS (
  SELECT id AS root, id FROM folders
  UNION ALL
  SELECT t.root, f.id FROM folders f JOIN tree t ON f.parent_id = t.id
), totals AS (
  SELECT t.root, COALESCE(SUM(fi.size), 0) AS total
  FROM tree t LEFT JOIN files fi ON fi.folder_id = t.id
  GROUP BY t.root
)
UPDATE folders SET size = totals.total FROM totals WHERE folders.id = totals.root;

UPDATE projects p
SET size = COALESCE((SELECT SUM(size) FROM files WHERE project_id = p.id), 0);

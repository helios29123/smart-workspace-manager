import { parentPort, workerData } from 'node:worker_threads';
import { FileTreeBuilder } from '../core/FileTree.js';
import { DuplicateFinder } from '../core/Hasher.js';

interface WorkerPayload {
  targetDir: string;
}

async function runWorker() {
  const { targetDir } = workerData as WorkerPayload;

  const builder = new FileTreeBuilder();
  const rootTree = await builder.build(targetDir);
  const allFiles = builder.flattenFiles(rootTree);

  // Tính hash SHA-256 cho các file có cùng kích thước để phát hiện trùng lặp
  const duplicates = await DuplicateFinder.findDuplicates(allFiles);
  const hashByPath = new Map<string, string>();
  for (const group of duplicates) {
    for (const file of group.files) {
      hashByPath.set(file.path, group.hash);
    }
  }

  const enrichedFiles = allFiles.map((file) => ({
    ...file,
    file_hash: hashByPath.get(file.path) ?? null,
  }));

  parentPort?.postMessage({
    summary: {
      totalFiles: rootTree.fileCount,
      totalSize: rootTree.size,
      duplicateGroups: duplicates.length,
    },
    files: enrichedFiles,
  });
}

runWorker().catch((err) => {
  throw err;
});
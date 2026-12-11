import * as fs from 'node:fs/promises';
import * as path from 'node:path';

interface FileNode {
  name: string;
  path: string;
  size: number;
  isDirectory: boolean;
  children?: FileNode[];
}

const IGNORE_DIRS = new Set(['node_modules', '.git', 'vendor']);

async function scanDirectory(dirPath: string): Promise<FileNode> {
  const stats = await fs.stat(dirPath);
  const name = path.basename(dirPath);

  if (!stats.isDirectory()) {
    return { name, path: dirPath, size: stats.size, isDirectory: false };
  }

  const entries = await fs.readdir(dirPath, { withFileTypes: true });
  const children: FileNode[] = [];
  let totalSize = 0;

  for (const entry of entries) {
    if (IGNORE_DIRS.has(entry.name)) continue;
    const fullPath = path.join(dirPath, entry.name);
    const childNode = await scanDirectory(fullPath);
    totalSize += childNode.size;
    children.push(childNode);
  }

  return { name, path: dirPath, size: totalSize, isDirectory: true, children };
}

async function main() {
  const targetDir = process.argv[2] || path.resolve('..');
  console.time('ScanTime');
  const tree = await scanDirectory(targetDir);
  console.timeEnd('ScanTime');
  console.log(JSON.stringify(tree, null, 2));
}

main().catch(console.error);
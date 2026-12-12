import * as path from 'node:path';
import { FileTreeBuilder } from './core/FileTree.js';
import { DuplicateFinder } from './core/Hasher.js';
import { FileTrie } from './core/Trie.js';

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(2)} ${units[i]}`;
}

async function main() {
  const targetDir = process.argv[2] || path.resolve('..');
  console.log(`🔍 Đang quét thư mục: ${targetDir}\n`);

  // 1. Xây dựng cây thư mục (Post-order DFS + Promise.all)
  console.time('1. Build FileTree');
  const builder = new FileTreeBuilder();
  const rootTree = await builder.build(targetDir);
  const allFiles = builder.flattenFiles(rootTree);
  console.timeEnd('1. Build FileTree');
  console.log(`   -> Tổng số file: ${rootTree.fileCount} | Tổng dung lượng: ${formatBytes(rootTree.size)}\n`);

  // 2. Nạp vào cây Trie & Test tìm kiếm tiền tố
  console.time('2. Build & Search Trie');
  const trie = new FileTrie();
  for (const file of allFiles) {
    trie.insert(file);
  }
  const searchResults = trie.searchByPrefix('ind'); // Thử tìm các file bắt đầu bằng "ind" (ví dụ index.ts, index.php)
  console.timeEnd('2. Build & Search Trie');
  console.log(`   -> Tìm thấy ${searchResults.length} file bắt đầu bằng "ind":`, searchResults.map((f) => f.name));
  console.log();

  // 3. Tìm file trùng lặp nội dung (Size Map + Stream SHA-256)
  console.time('3. Find Duplicates');
  const duplicates = await DuplicateFinder.findDuplicates(allFiles);
  console.timeEnd('3. Find Duplicates');
  console.log(`   -> Số nhóm file trùng lặp: ${duplicates.length}`);
  for (const dup of duplicates) {
    console.log(`      * Hash: ${dup.hash.slice(0, 12)}... | Lãng phí: ${formatBytes(dup.wastedBytes)}`);
    dup.files.forEach((f) => console.log(`        - ${f.path}`));
  }
}

main().catch(console.error);
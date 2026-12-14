import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import * as os from 'node:os';
import { FileTreeBuilder, FileNode } from './FileTree.js';
import { DuplicateFinder } from './Hasher.js';
import { FileTrie } from './Trie.js';

describe('Core Algorithms Unit Tests', () => {
  it('FileTrie: tìm kiếm chính xác tiền tố và giới hạn limit', () => {
    const trie = new FileTrie();
    const mockFiles: FileNode[] = [
      { name: 'index.ts', path: '/a/index.ts', extension: '.ts', size: 100, mtimeMs: 0, isDirectory: false, fileCount: 1 },
      { name: 'Index.php', path: '/b/Index.php', extension: '.php', size: 200, mtimeMs: 0, isDirectory: false, fileCount: 1 },
      { name: 'info.md', path: '/c/info.md', extension: '.md', size: 50, mtimeMs: 0, isDirectory: false, fileCount: 1 },
      { name: 'app.ts', path: '/d/app.ts', extension: '.ts', size: 300, mtimeMs: 0, isDirectory: false, fileCount: 1 },
    ];

    mockFiles.forEach((f) => trie.insert(f));

    assert.equal(trie.searchByPrefix('ind').length, 2);
    assert.equal(trie.searchByPrefix('in', 2).length, 2); // Kiểm tra giới hạn limit
    assert.deepEqual(trie.searchByPrefix('xyz'), []);
  });

  it('FileTreeBuilder & DuplicateFinder: tính tổng dung lượng DFS và bắt đúng file trùng nội dung', async () => {
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'swm-test-'));

    try {
      const file1 = path.join(tmpDir, 'original.txt');
      const file2 = path.join(tmpDir, 'duplicate.txt');
      const file3 = path.join(tmpDir, 'unique.txt');

      await fs.writeFile(file1, 'noi dung giong nhau 100%');
      await fs.writeFile(file2, 'noi dung giong nhau 100%');
      await fs.writeFile(file3, 'noi dung khac biet hoan toan');

      const builder = new FileTreeBuilder();
      const tree = await builder.build(tmpDir);
      const flat = builder.flattenFiles(tree);

      assert.equal(tree.fileCount, 3);
      assert.equal(flat.length, 3);

      const duplicates = await DuplicateFinder.findDuplicates(flat);
      assert.equal(duplicates.length, 1);
      assert.equal(duplicates[0].files.length, 2);
    } finally {
      await fs.rm(tmpDir, { recursive: true, force: true });
    }
  });
});
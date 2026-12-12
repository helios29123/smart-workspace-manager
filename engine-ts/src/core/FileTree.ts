import * as fs from 'node:fs/promises';
import * as path from 'node:path';

export interface FileNode {
  name: string;
  path: string;
  extension: string;
  size: number;
  mtimeMs: number; // Thời gian sửa đổi gần nhất (milliseconds)
  isDirectory: boolean;
  fileCount: number; // Tổng số file con bên trong (nếu là thư mục)
  children?: FileNode[];
}

export class FileTreeBuilder {
  private readonly ignoreDirs: Set<string>;

  constructor(ignoreDirs: string[] = ['node_modules', '.git', 'vendor', 'dist']) {
    this.ignoreDirs = new Set(ignoreDirs);
  }

  /**
   * Duyệt cây thư mục theo chiều sâu (Post-order DFS) kết hợp bất đồng bộ song song
   */
  public async build(targetPath: string): Promise<FileNode> {
    const stats = await fs.stat(targetPath);
    const name = path.basename(targetPath);

    // Base Case: Nếu là file lẻ
    if (!stats.isDirectory()) {
      return {
        name,
        path: targetPath,
        extension: path.extname(name).toLowerCase(),
        size: stats.size,
        mtimeMs: stats.mtimeMs,
        isDirectory: false,
        fileCount: 1,
      };
    }

    // Recursive Step: Đọc danh sách mục con trong thư mục
    const entries = await fs.readdir(targetPath, { withFileTypes: true });
    const validEntries = entries.filter((entry) => !this.ignoreDirs.has(entry.name));

    // Chạy song song tất cả các nhánh con bằng Promise.all
    const children = await Promise.all(
      validEntries.map((entry) => this.build(path.join(targetPath, entry.name)))
    );

    // Cộng dồn kích thước và số lượng file từ dưới lá lên thư mục cha
    let totalSize = 0;
    let totalFiles = 0;
    for (const child of children) {
      totalSize += child.size;
      totalFiles += child.fileCount;
    }

    // Sắp xếp con theo dung lượng giảm dần để dễ quan sát thư mục/file nặng nhất
    children.sort((a, b) => b.size - a.size);

    return {
      name,
      path: targetPath,
      extension: '',
      size: totalSize,
      mtimeMs: stats.mtimeMs,
      isDirectory: true,
      fileCount: totalFiles,
      children,
    };
  }

  /**
   * Làm phẳng (Flatten) cây thư mục thành mảng 1 chiều chứa toàn bộ file
   * Phục vụ cho việc đưa vào Hash Map và Trie ở bước sau
   */
  public flattenFiles(root: FileNode): FileNode[] {
    const result: FileNode[] = [];

    const traverse = (node: FileNode): void => {
      if (!node.isDirectory) {
        result.push(node);
        return;
      }
      if (node.children) {
        for (const child of node.children) {
          traverse(child);
        }
      }
    };

    traverse(root);
    return result;
  }
}
import * as fs from 'node:fs';
import * as crypto from 'node:crypto';
import { FileNode } from './FileTree.js';

export interface DuplicateGroup {
  hash: string;
  size: number;
  wastedBytes: number; // Dung lượng có thể giải phóng nếu xóa các bản thừa
  files: FileNode[];
}

export class DuplicateFinder {
  /**
   * Tính mã băm SHA-256 của file bằng Stream (an toàn cho file dung lượng lớn)
   */
  public static hashFile(filePath: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const hash = crypto.createHash('sha256');
      const stream = fs.createReadStream(filePath, { highWaterMark: 64 * 1024 }); // 64KB chunk

      stream.on('data', (chunk) => hash.update(chunk));
      stream.on('end', () => resolve(hash.digest('hex')));
      stream.on('error', (err) => reject(err));
    });
  }

  /**
   * Tìm toàn bộ các nhóm file trùng lặp nội dung với độ phức tạp trung bình O(n)
   */
  public static async findDuplicates(files: FileNode[]): Promise<DuplicateGroup[]> {
    // Bước 1: Gom nhóm theo kích thước (Size) - Độ phức tạp O(n)
    const sizeMap = new Map<number, FileNode[]>();

    for (const file of files) {
      if (file.size === 0) continue; // Bỏ qua file rỗng 0 byte
      const group = sizeMap.get(file.size) ?? [];
      group.push(file);
      sizeMap.set(file.size, group);
    }

    // Bước 2: Chỉ băm SHA-256 cho những nhóm có từ 2 file trở lên cùng kích thước
    const hashMap = new Map<string, FileNode[]>();

    for (const [, sameSizeFiles] of sizeMap) {
      if (sameSizeFiles.length < 2) continue;

      await Promise.all(
        sameSizeFiles.map(async (file) => {
          const fileHash = await this.hashFile(file.path);
          const group = hashMap.get(fileHash) ?? [];
          group.push(file);
          hashMap.set(fileHash, group);
        })
      );
    }

    // Bước 3: Lọc ra các nhóm thực sự trùng nội dung (>= 2 file cùng hash)
    const duplicates: DuplicateGroup[] = [];

    for (const [hash, matchedFiles] of hashMap) {
      if (matchedFiles.length > 1) {
        const fileSize = matchedFiles[0].size;
        duplicates.push({
          hash,
          size: fileSize,
          wastedBytes: fileSize * (matchedFiles.length - 1),
          files: matchedFiles,
        });
      }
    }

    // Sắp xếp nhóm gây tốn dung lượng nhất lên đầu
    return duplicates.sort((a, b) => b.wastedBytes - a.wastedBytes);
  }
}
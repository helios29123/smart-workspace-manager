<?php

declare(strict_types=1);

namespace App\Repositories;

use PDO;

class FileRepository
{
    public function __construct(private PDO $pdo) {}

    public function upsert(array $file): void
    {
        $sql = "
            INSERT INTO files (path, name, extension, size, file_hash, mtime_ms, tags, scanned_at)
            VALUES (:path, :name, :extension, :size, :file_hash, :mtime_ms, :tags, CURRENT_TIMESTAMP)
            ON CONFLICT(path) DO UPDATE SET
                name = excluded.name,
                extension = excluded.extension,
                size = excluded.size,
                file_hash = excluded.file_hash,
                mtime_ms = excluded.mtime_ms,
                tags = excluded.tags,
                scanned_at = CURRENT_TIMESTAMP
        ";

        $stmt = $this->pdo->prepare($sql);
        $stmt->execute([
            ':path'      => $file['path'],
            ':name'      => $file['name'],
            ':extension' => $file['extension'] ?? '',
            ':size'      => (int) ($file['size'] ?? 0),
            ':file_hash' => $file['file_hash'] ?? null,
            ':mtime_ms'  => (int) ($file['mtime_ms'] ?? $file['mtimeMs'] ?? 0),
            ':tags'      => json_encode($file['tags'] ?? []),
        ]);
    }

    public function findAll(): array
    {
        return $this->pdo->query("SELECT * FROM files ORDER BY size DESC")->fetchAll();
    }

    public function findDuplicates(): array
    {
        $sql = "
            SELECT file_hash, COUNT(*) as count, SUM(size) as total_size
            FROM files
            WHERE file_hash IS NOT NULL
            GROUP BY file_hash
            HAVING COUNT(*) > 1
        ";
        return $this->pdo->query($sql)->fetchAll();
    }
}
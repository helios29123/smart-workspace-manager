PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS files (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    path TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    extension TEXT NOT NULL DEFAULT '',
    size INTEGER NOT NULL DEFAULT 0,
    file_hash TEXT DEFAULT NULL,
    mtime_ms INTEGER NOT NULL,
    tags TEXT NOT NULL DEFAULT '[]', -- Lưu mảng nhãn JSON (vd: ["heavy", "old"])
    scanned_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Đánh Index tăng tốc độ tìm kiếm file trùng lặp (file_hash) và file nặng (size)
CREATE INDEX IF NOT EXISTS idx_files_hash ON files(file_hash);
CREATE INDEX IF NOT EXISTS idx_files_size ON files(size);
CREATE INDEX IF NOT EXISTS idx_files_name ON files(name);
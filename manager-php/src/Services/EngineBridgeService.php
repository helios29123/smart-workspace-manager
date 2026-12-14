<?php

declare(strict_types=1);

namespace App\Services;

use App\Repositories\FileRepository;
use RuntimeException;

class EngineBridgeService
{
    public function __construct(
        private FileRepository $repository,
        private RuleEngine $ruleEngine
    ) {}

    public function triggerScan(string $targetDir): array
    {
        $engineDir = dirname(__DIR__, 3) . '/engine-ts';
        $escapedDir = escapeshellarg($targetDir);

        // Chạy engine-ts và lấy output JSON
        $command = "cd " . escapeshellarg($engineDir) . " && npx tsx src/index.ts {$escapedDir} 2>&1";
        $output = shell_exec($command);

        if ($output === null) {
            throw new RuntimeException('Không thể thực thi tiến trình engine-ts.');
        }

        $decoded = json_decode($output, true);
        if (!is_array($decoded) || !isset($decoded['files'])) {
            throw new RuntimeException('Dữ liệu trả về từ engine-ts không hợp lệ: ' . $output);
        }

        // Gắn nhãn bằng RuleEngine & lưu toàn bộ vào SQLite
        foreach ($decoded['files'] as $file) {
            $file['tags'] = $this->ruleEngine->applyRules($file);
            $this->repository->upsert($file);
        }

        return [
            'status' => 'completed',
            'scanned_directory' => $targetDir,
            'summary' => $decoded['summary'],
            'duplicate_groups_in_db' => $this->repository->findDuplicates(),
        ];
    }
}
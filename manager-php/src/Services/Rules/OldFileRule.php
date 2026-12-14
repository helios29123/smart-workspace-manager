<?php

declare(strict_types=1);

namespace App\Services\Rules;

class OldFileRule implements TagRuleInterface
{
    public function __construct(private int $daysOld = 180) {} // Mặc định > 180 ngày chưa sửa

    public function evaluate(array $file): ?string
    {
        $mtimeSeconds = (int) (($file['mtime_ms'] ?? 0) / 1000);
        $cutoff = time() - ($this->daysOld * 86400);

        return ($mtimeSeconds > 0 && $mtimeSeconds < $cutoff) ? 'old' : null;
    }
}
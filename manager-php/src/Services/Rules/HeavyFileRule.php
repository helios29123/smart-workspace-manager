<?php

declare(strict_types=1);

namespace App\Services\Rules;

class HeavyFileRule implements TagRuleInterface
{
    public function __construct(private int $thresholdBytes = 50 * 1024 * 1024) {} // Mặc định 50MB

    public function evaluate(array $file): ?string
    {
        return ($file['size'] ?? 0) >= $this->thresholdBytes ? 'heavy' : null;
    }
}
<?php

declare(strict_types=1);

namespace App\Services\Rules;

interface TagRuleInterface
{
    /**
     * Trả về tên nhãn (vd: 'heavy', 'old') nếu file thỏa điều kiện, ngược lại trả về null
     */
    public function evaluate(array $file): ?string;
}
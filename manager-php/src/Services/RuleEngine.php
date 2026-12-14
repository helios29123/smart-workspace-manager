<?php

declare(strict_types=1);

namespace App\Services;

use App\Services\Rules\TagRuleInterface;

class RuleEngine
{
    /** @param TagRuleInterface[] $rules */
    public function __construct(private array $rules = []) {}

    public function addRule(TagRuleInterface $rule): void
    {
        $this->rules[] = $rule;
    }

    public function applyRules(array $file): array
    {
        $tags = [];
        foreach ($this->rules as $rule) {
            $tag = $rule->evaluate($file);
            if ($tag !== null) {
                $tags[] = $tag;
            }
        }
        return array_values(array_unique($tags));
    }
}
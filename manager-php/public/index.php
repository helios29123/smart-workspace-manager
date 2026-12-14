<?php

declare(strict_types=1);

require_once __DIR__ . '/../vendor/autoload.php';

use App\Core\Database;
use App\Core\Router;
use App\Repositories\FileRepository;
use App\Services\RuleEngine;
use App\Services\Rules\HeavyFileRule;
use App\Services\Rules\OldFileRule;

$router = new Router();
$repo = new FileRepository(Database::getConnection());
$ruleEngine = new RuleEngine([
    new HeavyFileRule(1024), // Test ngưỡng 1KB để dễ thấy nhãn 'heavy'
    new OldFileRule(30),
]);

$router->get('/api/health', fn() => ['status' => 'ok', 'php' => PHP_VERSION]);

$router->get('/api/test-seed', function () use ($repo, $ruleEngine) {
    $sampleFile = [
        'path'      => '/demo/archive_2024.zip',
        'name'      => 'archive_2024.zip',
        'extension' => '.zip',
        'size'      => 204800,
        'file_hash' => 'abc123hashdemo',
        'mtime_ms'  => (time() - 100 * 86400) * 1000, // 100 ngày trước
    ];

    $sampleFile['tags'] = $ruleEngine->applyRules($sampleFile);
    $repo->upsert($sampleFile);

    return ['message' => 'Seeded & tagged successfully', 'files' => $repo->findAll()];
});

$router->resolve($_SERVER['REQUEST_METHOD'], $_SERVER['REQUEST_URI']);
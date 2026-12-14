<?php

declare(strict_types=1);

require_once __DIR__ . '/../vendor/autoload.php';

use App\Core\Database;
use App\Core\Router;
use App\Repositories\FileRepository;
use App\Services\EngineBridgeService;
use App\Services\RuleEngine;
use App\Services\Rules\HeavyFileRule;
use App\Services\Rules\OldFileRule;

$router = new Router();
$repo = new FileRepository(Database::getConnection());
$ruleEngine = new RuleEngine([
    new HeavyFileRule(1024 * 1024), // 1MB
    new OldFileRule(90),           // 90 ngày
]);
$bridge = new EngineBridgeService($repo, $ruleEngine);

$router->get('/api/health', fn() => ['status' => 'ok', 'php' => PHP_VERSION]);

// Kích hoạt quét toàn bộ thư mục dự án thông qua Node.js Worker Thread
$router->get('/api/scan', function () use ($bridge) {
    $projectRoot = dirname(__DIR__, 2);
    return $bridge->triggerScan($projectRoot);
});

// Xuất báo cáo thống kê từ SQLite
$router->get('/api/report', function () use ($repo) {
    $allFiles = $repo->findAll();
    $duplicates = $repo->findDuplicates();

    return [
        'total_indexed_files' => count($allFiles),
        'duplicate_groups' => $duplicates,
        'top_largest_files' => array_slice($allFiles, 0, 5),
    ];
});

$router->resolve($_SERVER['REQUEST_METHOD'], $_SERVER['REQUEST_URI']);
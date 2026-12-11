<?php

declare(strict_types=1);

require_once __DIR__ . '/../vendor/autoload.php';

use App\Core\Router;

$router = new Router();

$router->get('/api/health', function () {
    return [
        'status' => 'ok',
        'service' => 'manager-php',
        'php_version' => PHP_VERSION,
        'timestamp' => date('c'),
    ];
});

$router->resolve($_SERVER['REQUEST_METHOD'], $_SERVER['REQUEST_URI']);
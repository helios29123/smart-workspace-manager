<?php

declare(strict_types=1);

namespace App\Core;

class Router
{
    private array $routes = [];

    public function get(string $path, callable|array $handler): void
    {
        $this->routes['GET'][$path] = $handler;
    }

    public function resolve(string $method, string $uri): void
    {
        $path = parse_url($uri, PHP_URL_PATH) ?: '/';
        $handler = $this->routes[$method][$path] ?? null;

        header('Content-Type: application/json; charset=utf-8');

        if ($handler === null) {
            http_response_code(404);
            echo json_encode(['error' => 'Route not found', 'path' => $path]);
            return;
        }

        echo json_encode($handler());
    }
}
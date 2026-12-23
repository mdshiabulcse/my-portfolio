<?php

use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

/*
 * Maintenance URLs for hosts without SSH (e.g. Hostinger shared hosting).
 * No login or token: they only run fixed commands and take no input.
 *
 *   /run/migrate   php artisan migrate --force   (runs pending migrations only)
 *   /run/cache     php artisan cache:clear
 *   /run/optimize  php artisan optimize:clear    (config, route, view, event, cache)
 *   /run/storage   php artisan storage:link
 */
Route::get('/run/{action}', function (string $action) {
    $commands = [
        'migrate' => ['migrate', ['--force' => true]],
        'cache' => ['cache:clear', []],
        'optimize' => ['optimize:clear', []],
        'storage' => ['storage:link', []],
    ];

    [$command, $options] = $commands[$action];
    $status = Artisan::call($command, $options);

    return response("php artisan {$command} (exit {$status})\n\n".Artisan::output(), 200)
        ->header('Content-Type', 'text/plain; charset=UTF-8');
})->where('action', 'migrate|cache|optimize|storage');

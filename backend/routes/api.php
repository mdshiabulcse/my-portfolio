<?php

use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\ContactController;
use App\Http\Controllers\Api\NowController;
use App\Http\Controllers\Api\PostController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\ProjectController;
use App\Http\Controllers\Api\ResearchController;
use App\Http\Controllers\Api\SeoController;
use App\Http\Controllers\Api\SettingsController;
use App\Http\Controllers\Api\SitemapController;
use App\Http\Controllers\Api\TextsController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    Route::get('/health', fn () => response()->json(['status' => 'ok']));

    Route::middleware(['api.locale', 'cache.public'])->group(function () {
        Route::get('/profile', ProfileController::class);
        Route::get('/projects', [ProjectController::class, 'index']);
        Route::get('/projects/{slug}', [ProjectController::class, 'show']);
        Route::get('/categories', CategoryController::class);
        Route::get('/posts', [PostController::class, 'index']);
        Route::get('/posts/{slug}', [PostController::class, 'show']);
        Route::get('/research', [ResearchController::class, 'index']);
        Route::get('/research/{slug}', [ResearchController::class, 'show']);
        Route::get('/now', NowController::class);
        Route::get('/sitemap', SitemapController::class);
        Route::get('/texts', TextsController::class);
        Route::get('/settings', SettingsController::class);
        Route::get('/seo', SeoController::class);
    });

    Route::post('/contact', [ContactController::class, 'store'])
        ->middleware(['api.locale', 'throttle:contact']);
});

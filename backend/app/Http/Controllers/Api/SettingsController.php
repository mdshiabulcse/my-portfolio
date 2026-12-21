<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SiteSetting;
use Illuminate\Http\JsonResponse;

class SettingsController extends Controller
{
    public function __invoke(): JsonResponse
    {
        $settings = SiteSetting::current();

        return response()->json(['data' => [
            'hero_scene' => $settings->heroScene(),
            'home' => $settings->homeConfig(),
            'tracking' => $settings->trackingConfig(),
            'updated_at' => $settings->updated_at->copy()->utc()->toIso8601ZuluString(),
        ]]);
    }
}

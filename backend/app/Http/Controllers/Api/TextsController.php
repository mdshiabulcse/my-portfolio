<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SiteText;
use App\Support\IcuPlaceholders;
use Illuminate\Http\JsonResponse;

class TextsController extends Controller
{
    public function __invoke(): JsonResponse
    {
        $locale = app()->getLocale();
        $out = [];

        SiteText::query()->where('editable', true)->whereNotNull('value')->orderBy('key')->get()
            ->each(function (SiteText $text) use ($locale, &$out) {
                $override = $text->overrides()[$locale] ?? null;
                $default = $text->defaultFor($locale);
                if ($override !== null && $default !== null && IcuPlaceholders::compatible($override, $default)) {
                    $out[$text->key] = $override;
                }
            });

        return response()->json(['data' => (object) $out]);
    }
}

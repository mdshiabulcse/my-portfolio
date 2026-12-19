<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\NowItem;
use App\Models\TimelineEntry;
use Illuminate\Http\JsonResponse;

class NowController extends Controller
{
    public function __invoke(): JsonResponse
    {
        $items = NowItem::query()->orderBy('sort_order')->orderBy('id')->get();
        $timeline = TimelineEntry::query()->orderByDesc('date')->orderByDesc('id')->get();

        $updated = collect([$items->max('updated_at'), $timeline->max('updated_at')])->filter()->max();

        return response()->json(['data' => [
            'updated_at' => ($updated ?? now())->copy()->utc()->toIso8601ZuluString(),
            'items' => $items->map(fn ($i) => ['type' => $i->type, 'text' => $i->translate('text') ?? ''])->values(),
            'timeline' => $timeline->map(fn ($t) => [
                'date' => $t->date->toDateString(),
                'title' => $t->translate('title') ?? '',
                'description' => $t->translate('description') ?? '',
            ])->values(),
        ]]);
    }
}

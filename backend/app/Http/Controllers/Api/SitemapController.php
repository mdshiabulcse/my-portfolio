<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Post;
use App\Models\Profile;
use App\Models\Project;
use App\Models\ResearchNote;
use App\Support\Locales;
use Illuminate\Http\JsonResponse;

class SitemapController extends Controller
{
    public function __invoke(): JsonResponse
    {
        $stamp = fn ($d) => ($d ?? now())->copy()->utc()->toIso8601ZuluString();
        $updated = $stamp(Profile::query()->first()?->updated_at);

        $entries = collect(['', 'about', 'projects', 'blog', 'research', 'now', 'contact'])
            ->map(fn ($path) => ['type' => 'static', 'path' => $path, 'locales' => Locales::codes(), 'updated_at' => $updated]);

        foreach (['project' => Project::class, 'post' => Post::class, 'research' => ResearchNote::class] as $type => $model) {
            $model::query()->published()->orderBy('id')->get()->each(function ($m) use (&$entries, $type, $stamp) {
                $entries->push(['type' => $type, 'slug' => $m->slug, 'locales' => $m->availableLocales(), 'updated_at' => $stamp($m->updated_at)]);
            });
        }

        return response()->json(['data' => $entries->values()]);
    }
}

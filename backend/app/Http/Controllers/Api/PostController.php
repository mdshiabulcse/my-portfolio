<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\PostResource;
use App\Http\Resources\PostSummaryResource;
use App\Models\Post;
use Illuminate\Http\Request;

class PostController extends Controller
{
    public function index(Request $request)
    {
        $data = $request->validate([
            'page' => ['nullable', 'integer', 'min:1'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:50'],
            'category' => ['nullable', 'string', 'max:100'],
            'q' => ['nullable', 'string', 'max:100'],
        ]);

        $locale = app()->getLocale();
        $term = trim($data['q'] ?? '');
        $like = '%'.addcslashes($term, '%_\\').'%';

        $paginator = Post::query()
            ->published()
            ->with('category')
            ->when($request->filled('category'), fn ($q) => $q->whereHas('category', fn ($c) => $c->where('slug', $data['category'])))
            ->when($term !== '', function ($q) use ($like, $locale) {
                $grammar = $q->getQuery()->getGrammar();
                $locales = array_unique([$locale, 'en']);
                // LOWER(...) keeps the match case-insensitive regardless of the JSON column collation.
                $q->where(function ($w) use ($grammar, $like, $locales) {
                    foreach ($locales as $l) {
                        foreach (['title', 'excerpt'] as $field) {
                            $w->orWhereRaw('LOWER('.$grammar->wrap("$field->$l").') LIKE ?', [mb_strtolower($like)]);
                        }
                    }
                });
            })
            ->orderByDesc('published_at')
            ->orderByDesc('id')
            ->paginate($data['per_page'] ?? 9);

        return PostSummaryResource::collection($paginator->items())->additional([
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
            ],
        ]);
    }

    public function show(string $slug): PostResource
    {
        $post = Post::query()->published()->with('category')->where('slug', $slug)->firstOrFail();

        $related = Post::query()->published()->with('category')
            ->whereKeyNot($post->id)
            ->orderByRaw('CASE WHEN category_id = ? THEN 0 ELSE 1 END', [$post->category_id])
            ->orderByDesc('published_at')
            ->limit(3)->get();

        $post->setRelation('related', $related);

        return new PostResource($post);
    }
}

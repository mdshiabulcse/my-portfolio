<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\CategoryResource;
use App\Models\Category;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    public function __invoke(Request $request)
    {
        $request->validate(['type' => ['nullable', 'in:post,project']]);
        $type = $request->query('type');

        $categories = Category::query()
            ->when($type, fn ($q) => $q->where('type', $type))
            ->withCount([
                'posts' => fn ($q) => $q->published(),
                'projects' => fn ($q) => $q->published(),
            ])
            ->orderBy('sort_order')->orderBy('id')
            ->get()
            ->each(function (Category $c) {
                $c->posts_count = $c->type === 'post' ? $c->posts_count : $c->projects_count;
            })
            ->filter(fn (Category $c) => $c->posts_count > 0)
            ->values();

        return CategoryResource::collection($categories);
    }
}

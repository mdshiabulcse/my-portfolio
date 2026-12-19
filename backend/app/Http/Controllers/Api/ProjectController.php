<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ProjectResource;
use App\Http\Resources\ProjectSummaryResource;
use App\Models\Project;
use Illuminate\Http\Request;

class ProjectController extends Controller
{
    public function index(Request $request)
    {
        $request->validate([
            'featured' => ['nullable', 'boolean'],
            'category' => ['nullable', 'string', 'max:100'],
            'limit' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $projects = Project::query()
            ->published()
            ->with('category')
            ->when($request->boolean('featured'), fn ($q) => $q->where('featured', true))
            ->when($request->filled('category'), fn ($q) => $q->whereHas('category', fn ($c) => $c->where('slug', $request->query('category'))))
            ->orderBy('sort_order')
            ->orderByDesc('published_at')
            ->orderByDesc('id')
            ->when($request->filled('limit'), fn ($q) => $q->limit((int) $request->query('limit')))
            ->get();

        return ProjectSummaryResource::collection($projects);
    }

    public function show(string $slug): ProjectResource
    {
        $project = Project::query()->published()
            ->with(['category', 'relatedPosts' => fn ($q) => $q->published()->with('category')->orderByDesc('published_at')])
            ->where('slug', $slug)
            ->firstOrFail();

        return new ProjectResource($project);
    }
}

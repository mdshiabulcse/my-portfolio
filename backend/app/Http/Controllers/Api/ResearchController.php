<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ResearchResource;
use App\Http\Resources\ResearchSummaryResource;
use App\Models\ResearchNote;
use Illuminate\Http\Request;

class ResearchController extends Controller
{
    public function index(Request $request)
    {
        $request->validate(['status' => ['nullable', 'in:casting,caught,seed']]);

        $notes = ResearchNote::query()->published()
            ->when($request->filled('status'), fn ($q) => $q->where('status', $request->query('status')))
            ->orderBy('sort_order')->orderByDesc('published_at')->orderByDesc('id')
            ->get();

        return ResearchSummaryResource::collection($notes);
    }

    public function show(string $slug): ResearchResource
    {
        return new ResearchResource(ResearchNote::query()->published()->where('slug', $slug)->firstOrFail());
    }
}

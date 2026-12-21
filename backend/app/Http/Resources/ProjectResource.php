<?php

namespace App\Http\Resources;

use App\Support\HtmlProcessor;
use App\Support\Locales;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ProjectResource extends ProjectSummaryResource
{
    public function toArray($request): array
    {
        $steps = $this->steps ?? [];
        $body = $this->t('body');

        return [
            ...parent::toArray($request),
            'role' => $this->t('role') ?? '',
            'live_url' => $this->live_url,
            'steps' => [
                'problem' => Locales::pick($steps['problem'] ?? null) ?? '',
                'approach' => Locales::pick($steps['approach'] ?? null) ?? '',
                'result' => Locales::pick($steps['result'] ?? null) ?? '',
            ],
            'metrics' => Locales::pickInItems($this->metrics, ['label']),
            'body_html' => filled($body) ? HtmlProcessor::sanitize($body) : null,
            'gallery' => array_values(array_map(
                fn ($path) => Storage::disk('public')->url($path),
                $this->gallery ?? []
            )),
            'seo' => $this->resource->seoArray(
                $this->t('title'),
                $this->t('summary') ?: Str::limit(trim(strip_tags((string) $body)), 160),
            ),
            'related_posts' => PostSummaryResource::collection($this->relatedPosts),
        ];
    }
}
